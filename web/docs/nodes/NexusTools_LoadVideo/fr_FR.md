# Load Video - NexusTools {#load-video-nexustools}

Chargez un fichier vidéo, regardez-le dans le node et envoyez son image (**VIDEO**) et son son (**AUDIO**) au reste du workflow.

Vous pouvez changer sa fréquence d'images, sa durée et sa taille, la retourner, et y marquer des régions : pour ne garder que certains passages (**Keep**), ou pour choisir les passages que [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) va régénérer (**Replace**). Les images ne sont décodées que lorsqu'un node en a besoin : charger le fichier ne décode pas la vidéo, et un workflow qui n'utilise que le son ne décode aucune image. Un batch **IMAGE** des images est disponible sur demande.

![Load Video en mode Standard : le lecteur, la waveform avec une région, FULL | TRIM | MERGE et la ligne Outside regions](asset/help/nodes/nexustools_load_video_01_standard.webp)

## Source {#source}

`video` est un fichier du dossier d'entrée (input) de ComfyUI (sous-dossiers compris) : MP4, MOV, MKV, WebM, AVI, M4V, GIF, MPG, MPEG,
WMV, FLV, OGV ou TS. Ajoutez-en un avec le bouton d'import, ou déposez un fichier vidéo sur le node ou sur son lecteur. Si
*Settings > NexusTools > Drag & Drop > Video* est réglé sur **NexusTools — Load Video**, une vidéo déposée sur une zone vide du canvas
crée ce node.

Un fichier déjà présent dans le dossier d'entrée est réutilisé ; un fichier différent dont le nom est déjà pris est enregistré sous
`name (1).ext`. Un fichier plus gros que la limite d'import de ComfyUI est envoyé en flux continu (streaming), avec sa progression
affichée sous le lecteur (un tel fichier est toujours enregistré comme nouvelle copie). Le fichier est sélectionné une fois enregistré ;
un import qui échoue garde le fichier actuel et en donne la raison.

Load Video s'exécute de nouveau quand son fichier change sur le disque, même sous le même nom.

## Lecteur {#player}

Le lecteur lit le fichier choisi immédiatement, sans exécution : **Play / Pause** (ou un clic sur l'image), **Loop**, **Sound** (coupe le son du lecteur seulement, jamais celui des sorties), la waveform, le temps de la tête de lecture, **Download** et **Fullscreen**. Les
retournements se voient sur l'image. Le redimensionnement et `force_fps` ne sont pas montrés : le lecteur lit toujours les images
d'origine du fichier source.

### Waveform et sélection {#waveform-and-selection}

Sous l'image, l'audio du fichier est dessiné sur **toute la durée du fichier**. Une vidéo sans audio affiche
une ligne plate et **No audio** ; le lecteur fonctionne de la même façon. La waveform est lue sur la seule piste audio (les images ne
sont pas décodées) et apparaît au bout d'un moment sur une longue vidéo (« Analysing audio… »).

C'est la waveform de [Load Audio](#doc/nodes/NexusTools_LoadAudio), dans la Waveform Color globale (*Settings > NexusTools >
Load Audio > Waveform Color*), avec sa tête de lecture et ses commandes. La partie que l'exécution chargera est teintée et ses barres
allumées, le reste en gris, et ses temps et sa durée sont indiqués sous la waveform. Cette partie est calculée avec les mêmes règles que
l'exécution (arrondi à l'image, `force_fps`, fréquence d'images variable), à partir du premier de ces éléments qui est défini :

- `start_seconds` et / ou `duration_seconds` reliés : leur fenêtre ([Entrées de début et de durée](#start-and-duration-inputs)) ;
- sinon les régions tracées sur la waveform ([Régions](#regions)) ;
- sinon la fenêtre que donnent `max_frames` et `skip_first_frames`.

Tant qu'une partie du fichier est exclue, l'aperçu **ne lit que la sélection** : **Play** démarre à son début (et y revient une fois sa
fin atteinte), la lecture s'arrête à sa fin, et la tête de lecture reste à l'intérieur quand vous la faites glisser. Changer une valeur
Seconds, une région ou un widget déplace aussitôt la sélection et ces limites, sans exécution, même pendant la lecture. Quand rien n'est
exclu, tout le fichier est lu jusqu'à sa fin. Les temps sont ceux du fichier, comptés depuis sa première image.

- Un **clic** dans une région lance la lecture à partir de cette région (à partir de la tête de lecture si elle s'y trouve déjà) ;
  pendant la lecture, un clic dans une autre région y saute et poursuit la lecture, un clic dans la région en cours la met en pause. Un
  clic hors des régions lance ou met en pause la lecture à partir de la tête de lecture. Un clic n'agit qu'un cinquième de seconde plus
  tard, pour qu'un double-clic ne soit pas aussi compté comme un clic.
- La tête de lecture se déplace avec son **triangle**, ou en saisissant son temps dans le champ **▼ 0:00.000** (faites-le varier avec
  **↑** / **↓** ou la molette, comme dans Start / End ; **Échap** la ramène à sa position de départ).
- **Loop** (le bouton à côté de Play) relance la lecture en boucle au lieu de s'arrêter. En FULL, la boucle porte sur la région
  sélectionnée (un clic en sélectionne une autre), ou sur toute la source si aucune n'est sélectionnée. En TRIM et en MERGE, elle porte
  sur tout le résultat -- du début de la première région à la fin de la dernière, blancs silencieux compris (TRIM), ou les régions l'une
  après l'autre, sans les blancs (MERGE) -- et sélectionner une région n'y change rien. Loop activé, un **double-clic** sur une région
  boucle aussitôt cette seule région ; un clic sur une région revient au résultat entier. Un double-clic ne supprime jamais de région.
  Appuyez sur Play pour arrêter. Loop n'est pas enregistré et ne modifie jamais les sorties.

Quand une valeur reliée est calculée par un autre node, la sélection n'est connue qu'à l'exécution : la waveform indique
**Selection set at run** et tout le fichier est lu. Une sélection vide (un début à la fin ou au-delà, par exemple) indique
**Empty selection: the run will stop**. Rien de tout cela ne modifie les sorties.

### Régions {#regions}

Les régions se tracent sur la waveform, comme dans Load Audio :

| Sur la waveform | Ce que ça fait |
| --- | --- |
| Glisser sur une zone vide | Trace une région. Tracez-en autant que nécessaire. |
| Glisser un bord | La redimensionne. Lecture arrêtée, un bord que vous approchez de la tête de lecture s'aimante sur le début de l'image affichée. |
| Glisser à l'intérieur | La déplace. |
| **Suppr** (Delete) / **Retour arrière** (Backspace) (après un appui sur une région) | Supprime cette région. |
| Appui sur une région | La sélectionne : ses deux poignées passent en rouge carmin. |
| **Start** / **End** (sous les boutons, une région sélectionnée) | Ses bords, affichés sous la forme **0:03.719** (minutes:secondes) : tapez **1:05.250** ou une valeur en secondes (**65.25**), puis **Entrée** (quitter le champ valide aussi) ; **Échap** rétablit la valeur. **↑** / **↓**, ou la molette sur le champ actif, font varier le chiffre situé après le curseur (1 s, puis 100, 10 ou 1 ms). Une valeur qui dépasse une région voisine ou la fin s'y arrête (bordure ambre) ; un Start placé après son End, ou un End placé avant son Start, est refusé (bordure rouge). |
| **Reset** (la gomme, dans la rangée de boutons) | Supprime toutes les régions, même quand elles sont ignorées. Reset est grisé quand il n'y en a aucune. Les nodes Seconds reliés ne sont pas modifiés. |
| Clic | Dans une région : lit à partir d'elle (pendant la lecture : y saute ; dans la région en cours : pause). Ailleurs : lecture / pause. |
| Double-clic sur une région (Loop activé) | Boucle cette seule région ; un clic revient au résultat entier (TRIM / MERGE). |
| Glisser le triangle de la tête de lecture | Se déplace dans la vidéo. |

En **Keep** (par défaut ; voir **Keep et Replace** plus bas), les régions sont la sélection que charge l'exécution : la vidéo, `audio`
et `video_frames` les suivent, selon **FULL**, **TRIM** ou **MERGE** ([Timeline](#timeline-full-trim-merge)). Chaque région devient un
nombre entier d'images, arrondi comme pour les [Entrées de début et de durée](#start-and-duration-inputs). Les régions qui se touchent ou
se chevauchent sont fusionnées : aucune image n'est jamais chargée deux fois. Une région trop courte pour contenir une image, ou
entièrement au-delà de la fin de la vidéo, est écartée ; une région qui dépasse la fin y est coupée. Si des régions sont tracées mais
qu'aucune ne contient d'image, l'exécution s'arrête avec un message (la waveform indique **Empty selection: the run will stop**) :
retracez-les, ou supprimez-les pour charger toute la vidéo.

Les régions **remplacent** `max_frames` et `skip_first_frames` (conservés, mais signalés comme ignorés : **● regions: max 100 ignored**).
Elles sont enregistrées avec le workflow, chaque modification est une étape d'Undo, et choisir un autre fichier sur ce node les supprime.

**Pas de région, pas de changement.** Sans région, la vidéo se charge exactement comme si les régions n'existaient pas, quels que soient
le mode et les choix Outside : toutes les images, l'audio d'origine, aucune image noire, aucun silence ajouté. Inutile de tracer une
région sur toute la vidéo pour obtenir l'original.

Tant que `start_seconds` ou `duration_seconds` est relié, ce sont ces entrées qui décident : les régions sont conservées mais ignorées
(**● regions ignored**) et ne peuvent pas être modifiées ; elles s'appliquent de nouveau une fois les entrées déconnectées. **Reset** les
supprime malgré tout. Les régions ne modifient jamais un node Seconds. L'indicateur ● ne fait qu'informer : cliquer dessus ne fait rien.

### Timeline : FULL, TRIM, MERGE {#timeline-full-trim-merge}

**FULL | TRIM | MERGE**, dans la rangée de boutons, indiquent ce que les régions font de la vidéo. Le fichier source n'est jamais
modifié.

| Mode | Résultat | Durée |
| --- | --- | --- |
| **FULL** | Toute la vidéo. Les régions gardent leurs images et leur son ; en dehors, les choix **Outside regions** s'appliquent. | Celle de la vidéo |
| **TRIM** | Du début de la première région à la fin de la dernière. Entre les régions : images noires et silence. | Cette étendue |
| **MERGE** | Les régions mises bout à bout, dans l'ordre chronologique : aucune image noire, aucun silence, aucune image répétée aux raccords. | Les images des régions |

Avec une seule région, TRIM et MERGE donnent cette région seule. En FULL, dès qu'il existe au moins une région, la ligne sous Start / End
affiche **Outside regions** :

| Video | Audio | En dehors des régions |
| --- | --- | --- |
| **Black** | **Mute** | Images noires et silence. |
| **Keep** | **Mute** | Les images d'origine, sans son. |
| **Black** | **Keep** | Images noires, le son d'origine sans coupure. |
| **Keep** | **Keep** | Les images et le son d'origine. |

Video **Keep** + Audio **Keep** restitue la vidéo d'origine tout en gardant les régions : servez-vous-en pour comparer le résultat masqué
à la source, puis revenez au réglage précédent. Ces choix sont masqués en TRIM et MERGE et tant qu'il n'y a pas de région ; leurs valeurs
sont gardées pour la fois suivante. Un nouveau node démarre en FULL avec Black et Mute. Un workflow enregistré avant l'arrivée des modes,
avec son unique région, s'ouvre en **TRIM** : il charge ce qu'il chargeait.

Les images noires ont la taille de la sortie (après redimensionnement) et ne sont jamais décodées. En MERGE, le son de chaque région
commence exactement sur sa première image dans la sortie : le son et l'image restent synchrones quels que soient le nombre de régions et
la fréquence d'images. Une vidéo sans audio fonctionne dans tous les modes (il n'y a toujours pas d'`audio`).

**Preview** (la case à cocher après les choix Outside regions, enregistrée avec le workflow ; décochée sur un nouveau node) décide de ce
que le lecteur montre des régions :

- **Cochée** : le lecteur montre ce que produit l'exécution. Là où la sortie est noire (FULL avec Video Black, les blancs de TRIM, et en
  MERGE les passages écartés), l'image passe au noir avec la mention *Outside the regions* ; là où la sortie est silencieuse (FULL avec
  Audio Mute, les blancs de TRIM), le son est coupé.
- **Décochée** : le lecteur montre la source, image et son, avec une légère teinte jaune là où l'exécution passe l'image au noir.

Dans les deux cas, Play couvre toute la vidéo en FULL et l'étendue des régions en TRIM, et saute les blancs en MERGE.

### Keep et Replace {#keep-and-replace}

**Keep | Replace**, au bout à droite de la ligne Start / End, décide de ce que signifient les régions. Basculer ne modifie jamais les
régions elles-mêmes ; chaque bascule est une étape d'Undo.

- **Keep** (par défaut) : les régions sont ce que charge l'exécution, comme décrit plus haut.
- **Replace** : les régions sont les passages que [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) va refaire. Elles sont
  tracées en orange. L'exécution charge toujours toute la vidéo (FULL : TRIM et MERGE sont grisés), et tout ce qui est hors des régions
  reste identique à la source. La ligne de choix devient **Inside regions** et s'applique à l'intérieur des régions : Video **Black** ou
  **Keep**, Audio **Mute** ou **Keep**. Avec **Preview** cochée, l'image passe au noir à l'intérieur des régions (Video Black) avec la
  mention *Replaced region*, et le son y est coupé (Audio Mute). Avec Preview décochée, une légère teinte bleue marque les passages
  gardés tels quels.

Pour Regions Generator, les passages à générer sont, en Keep, les passages écartés : hors des régions en FULL, entre elles en TRIM
(aucun en MERGE) ; en Replace, les régions elles-mêmes.

## Paramètres {#controls}

| Paramètre | Par défaut | Ce qu'il fait |
| --- | --- | --- |
| `flip_horizontal` | off | Retourne chaque image en miroir, de gauche à droite. |
| `flip_vertical` | off | Retourne chaque image en miroir, de haut en bas. |
| `max_frames` | 0 | Nombre d'images à garder à partir du début, après `force_fps`. 0 = toutes. |
| `force_fps` | 0 | Une fréquence d'images constante, obtenue en répétant ou en supprimant des images sur toute la vidéo. 0 = la fréquence propre de la vidéo. |
| `skip_first_frames` | 0 | Images retirées au début de ce que `max_frames` a gardé. |
| `custom_width` | 0 | 0 = d'origine. Réglé seul : la hauteur suit, proportionnellement. |
| `custom_height` | 0 | 0 = d'origine. Réglé seul : la largeur suit, proportionnellement. |
| `generate_video_frames` | off | Sort aussi les images sous forme de batch IMAGE (voir [video_frames](#video-frames)). |

Ils s'appliquent dans cet ordre : `force_fps`, puis `max_frames`, puis `skip_first_frames`. Exemple : une vidéo de 300 images avec
`max_frames` 100 et `skip_first_frames` 10 donne les images 11 à 100 de la source, soit 90 images.

- Avec `custom_width` et `custom_height` tous deux réglés, les images remplissent ce format et le surplus est recadré au centre : elles
  ne sont jamais étirées. Le redimensionnement utilise Lanczos ; les retournements s'appliquent après.
- Une vidéo à **fréquence d'images variable** est convertie en fréquence constante : chaque image de sortie montre l'image source
  affichée à l'écran à cet instant. La fréquence est `force_fps`, ou la fréquence moyenne de la vidéo.
- Les métadonnées de rotation et la transparence ne sont pas appliquées : les images sont lues telles qu'elles sont stockées, en RGB.
- Si `skip_first_frames` retire toutes les images gardées, l'exécution s'arrête avec un message : baissez-le, ou augmentez `max_frames`.

## Entrées de début et de durée {#start-and-duration-inputs}

Deux sockets facultatifs, affichés en Standard comme en Advanced, sélectionnent les images en secondes : `start_seconds` et
`duration_seconds`. Ils sont faits pour [Start Seconds](#doc/nodes/NexusTools_StartSeconds) et
[Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (chacun uniquement sur son propre socket ; un lien croisé est refusé) et
acceptent n'importe quel FLOAT.

Dès qu'au moins l'un d'eux est relié, il **remplace** `max_frames` et `skip_first_frames` : leurs valeurs sont conservées mais
ignorées, et la ligne sous le lecteur le signale (par exemple **● seconds: max 100, skip 10 ignored**).

- `start_seconds` seul : de ce temps jusqu'à la fin. `duration_seconds` seul : depuis 0, sur cette durée. Les deux : cette fenêtre.
- Les temps se rapportent à la vidéo après `force_fps` (ou après conversion d'une fréquence d'images variable en fréquence constante).
  La première image est la plus proche du début demandé, et la durée est arrondie au nombre entier d'images le plus proche (une demi-image
  est arrondie au-dessus), comme Load Audio le fait avec les échantillons.
- La fenêtre s'arrête à la fin de la vidéo. Une fenêtre vide (un début à la fin ou au-delà, une durée de 0) arrête l'exécution avec un
  message.
- L'audio suit la fenêtre, les images ne sont toujours décodées que lorsqu'un node en a besoin, et `video_frames` ne décode que la
  fenêtre.

Choisir un autre fichier sur ce node (liste, import ou dépôt) remet un Start Seconds relié à 0 et règle Duration Seconds sur la durée de
la vidéo, dès que le navigateur la connaît -- sauf si ce node Seconds alimente aussi un autre Load Audio ou Load Video : il est alors
laissé tel quel. Le chargement d'un workflow ne les modifie jamais. Tant que la durée de la vidéo est connue, elle sert de plage aux
nodes Seconds, comme avec Load Audio.

## Audio {#audio}

`audio` est la vraie bande-son du fichier, coupée aux images sélectionnées et synchrone avec elles : la première image de sortie est à
0 s, et chaque son garde sa place par rapport aux images (avec des régions, silence là où la [Timeline](#timeline-full-trim-merge) le prévoit). `force_fps` ne modifie ni la vitesse ni la hauteur de l'audio. Un fichier sans flux audio ne donne pas
d'audio : un node qui en a besoin s'arrête alors.

L'audio de la sélection est gardé en mémoire (environ 1,3 Go par heure en 48 kHz stéréo).

## video_frames {#video-frames}

`video_frames` est la sélection sous forme de batch IMAGE, pour les nodes qui prennent des images. Cette sortie exige
`generate_video_frames` activé (en Advanced) : toutes les images sont alors décodées en mémoire d'un coup, environ
largeur × hauteur × 12 octets par image (une image 1920 × 1080 : environ 25 Mo) ; les vidéos longues ou de grande taille demandent donc
beaucoup de RAM. Désactivé, un node alimenté par `video_frames` s'arrête avec un message au lieu de recevoir une image vide.

La sortie `video` n'en a jamais besoin : préférez-la chaque fois que le node suivant prend une VIDEO, comme
[Save Video](#doc/nodes/NexusTools_SaveVideo).

## Sorties {#outputs}

| Sortie | Type | Valeur |
| --- | --- | --- |
| `video` | VIDEO | La sélection. Ses images sont décodées par les nodes qui les utilisent. |
| `audio` | AUDIO | La bande-son de la sélection ; rien quand le fichier n'a pas d'audio. |
| `filename` | STRING | Le nom du fichier, sans dossier ni extension. |
| `filename_ext` | STRING | Le nom du fichier avec son extension, sans dossier. |
| `width`, `height` | INT | La taille des images après redimensionnement. |
| `fps` | FLOAT | La fréquence d'images de la sélection (`force_fps` s'il est réglé). |
| `frame_count` | INT | Le nombre d'images de la sélection. |
| `duration` | FLOAT | La durée de la sélection, en secondes. |
| `video_frames` | IMAGE | La sélection sous forme d'images, uniquement avec `generate_video_frames` activé. |
| `region_plan` | NEXUSTOOLS_REGION_PLAN | Pour les nodes Regions : les régions et les passages qu'il reste à générer (en Keep : hors des régions en FULL, entre elles en TRIM, aucun en MERGE ; en Replace : les régions elles-mêmes), en images et en échantillons de la sélection. |

La VIDEO d'un fichier à fréquence constante non modifié (aucun paramètre réglé, aucune région -- ou FULL avec Keep + Keep) est le
fichier lui-même : Save Video peut alors copier ses flux sans réencodage. Tout paramètre réglé, une région qui modifie le résultat ou une
fréquence d'images variable en font une nouvelle sélection, encodée à l'enregistrement.

La fréquence d'images est celle à laquelle correspond l'horodatage de chaque image. Un fichier dont la fréquence moyenne annoncée ne correspond pas (certains MKV, y compris les copies MKV faites par ComfyUI) garde sa vraie fréquence et son nombre d'images, et il est encodé à l'enregistrement.

## Standard et Advanced {#standard-and-advanced}

Les boutons **Standard** / **Advanced**, au bout à droite de la dernière ligne, passent de l'un à l'autre ; le mode actuel est allumé.

- **Standard** : le fichier, les retournements, l'import, le lecteur, et les sorties `video`, `audio`, `filename`, `filename_ext`,
  `width`, `height`, `region_plan`.
- **Advanced** : en plus `max_frames`, `force_fps`, `skip_first_frames`, `custom_width`, `custom_height`, `generate_video_frames`, et les
  sorties `fps`, `frame_count`, `duration`, `video_frames`.

Changer de mode ne fait qu'afficher ou masquer : aucune valeur n'est réinitialisée. Un paramètre resté réglé alors que Standard est
affiché est signalé sous le lecteur (pour information seulement : passez en Advanced pour l'afficher). Les sockets `start_seconds` et
`duration_seconds` s'affichent dans les deux modes. Un socket du mode Advanced relié n'est jamais masqué : le node reste en Advanced, et Standard est refusé tant que ce lien n'est pas supprimé. Un paramètre
masqué en Standard n'accepte aucun nouveau lien, pas même un lien déposé sur le node : passez d'abord en Advanced (un message l'indique).

![Load Video en mode Advanced : les options de chargement et les sorties fps, frame_count et duration](asset/help/nodes/nexustools_load_video_02_advanced.webp)

## Réglages {#settings}

Le panneau ⚙ : **Node** (View, Standard ou Advanced). **Save** l'applique à ce node ; **Save as default** en fait aussi la vue avec
laquelle démarre chaque nouveau Load Video. **Reset** affiche votre valeur par défaut enregistrée et **Factory reset** affiche Standard,
jusqu'à ce que vous appuyiez sur Save. Tant qu'un socket du mode Advanced est relié, la vue reste Advanced.

![Le panneau Load Video Settings : Node, View](asset/help/nodes/nexustools_load_video_03_settings.webp)
