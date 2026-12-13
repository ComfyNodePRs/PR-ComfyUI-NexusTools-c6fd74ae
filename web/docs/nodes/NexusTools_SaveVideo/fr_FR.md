# Save Video - NexusTools {#save-video-nexustools}

Enregistrez votre vidéo en fichier MP4 ou MKV et regardez-la directement dans le node, avec ou sans son.

Placez-le en fin de workflow pour garder le résultat, pour n'enregistrer que certains passages de la vidéo grâce aux régions, ou pour mettre le workflow en pause et vérifier la vidéo avant qu'elle soit enregistrée. Il accepte une VIDEO ou un batch d'images.

![Save Video en mode Standard, en attente en Pause : l'aperçu, sa waveform avec une région, FULL | TRIM | MERGE, Outside regions et Save](asset/help/nodes/nexustools_save_video_01_main_standard.webp)

## Source {#source}

Reliez **une seule** source -- ni les deux, ni aucune (l'exécution s'arrête alors avec un message) :

| Entrée | Ce que c'est | Comment elle est écrite |
| --- | --- | --- |
| `video_frames` | Un batch IMAGE : chaque image est une frame de la vidéo. | Encodée ici, à la fréquence **fps** (24 par défaut), avec le codec vidéo choisi. |
| `video` | Une VIDEO, par exemple venant de [Load Video](#doc/nodes/NexusTools_LoadVideo). | Ses flux sont conservés : **fps** ne sert pas (la VIDEO garde sa propre fréquence d'images) et reste masqué tant que `video` est reliée. |

Une VIDEO est recopiée flux par flux quand c'est possible, et réencodée seulement si le conteneur ou le codec doit changer. Les codecs
choisis sont vérifiés par rapport à ce qui est écrit, jamais remplacés discrètement :

- **H.264** : toujours possible. Une VIDEO qui n'est pas déjà en H.264 est réencodée en H.264.
- **H.265** : uniquement pour un fichier VIDEO déjà en H.265 et recopié tel quel (même conteneur, sans découpe ni recadrage) ; sinon
  l'exécution s'arrête : choisissez H.264, ou reliez `video_frames`. Avec des [régions](#regions) qui modifient la vidéo, H.265 fonctionne
  toujours : la VIDEO est alors décodée puis encodée par le node lui-même.

Seul le premier flux vidéo de la VIDEO est conservé, avec au plus un flux audio (voir [Audio](#audio)).

## Nom de fichier {#file-name}

Le fichier est nommé **prefix**\_**filename**\_**counter**, par exemple `Shot_Take_00001.mp4`. Une partie vide est omise :
avec un prefix vide, le fichier s'appelle `Take_00001.mp4`. Prefix et filename ne peuvent pas être vides tous les deux.

- **prefix** peut désigner un sous-dossier du dossier de sortie (output) (`clips/Shot`) et utiliser les variables ComfyUI du type
  `%date:...%`, comme les nodes d'enregistrement natifs de ComfyUI.
- **filename** peut lui aussi désigner des sous-dossiers (`Tina/Take`, ou `Tina\Take`) : `Tina/Take` enregistre `Tina/Take_00001.mp4` dans le dossier de sortie, sous le sous-dossier du préfixe. Un dossier manquant est créé, et chaque dossier a son propre compteur. Ils doivent rester à l'intérieur du dossier de sortie : un lecteur (`C:`), un `/` ou un `\` au début, un dossier vide, `.` ou `..`, ou un jeton dans un dossier est refusé. Une Pause garde son aperçu dans le même sous-dossier du dossier temporaire.
- Les accents, les espaces et les autres caractères Unicode sont conservés. Seuls les caractères interdits dans un nom de fichier
  (`< > : " / \ | ? *`) et les caractères de contrôle sont remplacés par `_` ; les espaces en début et en fin ainsi que les points
  finaux sont supprimés.

### Jetons {#tokens}

**filename** peut contenir des jetons, remplacés par leur valeur au moment de l'enregistrement :

| Jeton | Valeur |
| --- | --- |
| `{date}` | `2026-10-03` |
| `{time}` | `18-04-05` |
| `{counter}` | le compteur, placé à cet endroit |
| `{width}`, `{height}` | taille de l'image, `1280`, `720` |
| `{fps}` | fréquence d'images, `24`, `23.976` |
| `{duration}` | durée en secondes, `2.5` |
| `{frames}` | nombre d'images |

`Video_{date}_{counter}` donne `Video_2026-10-03_00001.mp4` ; `{width}x{height}_{fps}fps` donne `1280x720_24fps_00001.mp4`.
Sans `{counter}`, le compteur est ajouté à la fin, comme pour un nom simple ; `{counter}` ne peut figurer qu'une fois. Tout autre
`{word}` arrête l'exécution avec un message qui liste les jetons reconnus.

### Champ Filename et entrée filename {#filename-field-and-filename-input}

Le champ **Filename** du node sert à taper le nom de fichier (un champ texte ordinaire : curseur, sélection, copier-coller).
En Advanced, le **filename builder** placé dessous insère un jeton à l'endroit du curseur, ou à la place du texte sélectionné ;
**Clear** vide le nom, **Reset** remet le nom par défaut, et **Will save as** affiche le nom qu'une exécution donnerait à cet instant
(`{counter}` et les valeurs propres à la vidéo restent sous forme de jetons jusqu'à l'exécution).

Le socket d'entrée **filename** reçoit à la place un texte venant d'un autre node. Tant qu'il est connecté, ce texte sert de nom de
fichier (jetons compris) : le champ et le builder sont désactivés, et le nom tapé est conservé tel quel. Déconnectez-le et le nom tapé
sert de nouveau. Un workflow enregistré auparavant garde son nom tapé, et un lien qu'il avait vers le filename passe sur cette entrée.

## Compteur {#counter}

Le compteur vaut le plus grand numéro déjà utilisé pour exactement ce nom (avec le texte autour de `{counter}`) et cette extension, plus un. Les trous ne sont pas comblés : avec
`file_00001` et `file_00003` dans le dossier, le fichier suivant est `file_00004`. Un fichier existant n'est jamais écrasé, même quand
deux exécutions se terminent en même temps. Les fichiers MP4 et MKV sont numérotés séparément.

**digits** (Advanced, de 1 à 8, 5 par défaut) est le nombre minimal de chiffres du compteur, complété par des zéros : 3 donne
`Video_001`. Un compteur plus long n'est jamais tronqué (3 chiffres : `Video_1234`).

## Format {#format}

| Réglage | Choix |
| --- | --- |
| **container** | MP4, MKV |
| **video_codec** | H.264 (lisible presque partout), H.265 (fichiers plus légers) |
| **audio_codec** | MP4 : AAC, MP3. MKV : AAC, MP3, FLAC, PCM 16-bit, Opus |
| **audio_quality** | 96 à 320 kbps, pour AAC, MP3 et Opus |

MKV est un conteneur, comme MP4 : un seul fichier qui réunit le flux vidéo et le flux audio. Il accepte simplement davantage de codecs
audio. FLAC et PCM sont sans perte : ils n'ont donc pas de réglage de qualité. Opus accepte 8, 12, 16, 24 ou 48 kHz : une autre fréquence d'échantillonnage est enregistrée à la suivante au-dessus (au-delà de 48 kHz : 48 kHz). Le MP3 au-delà de 48 kHz est
écrit à 48 kHz.

Seules ces combinaisons sont proposées. Un choix que le conteneur n'accepte pas n'est jamais remplacé par un autre : le node
s'arrête avec un message qui indique ce qu'il faut changer.

## Audio {#audio}

**Audio Off** : le fichier n'a aucun flux audio, quel que soit ce qui est relié (l'audio d'une VIDEO est supprimé). Les options audio sont masquées.

Avec **Audio On**, tout dépend de la source :

| Source | `audio` reliée | `audio` non reliée |
| --- | --- | --- |
| `video_frames` | L'audio est encodé avec **audio_codec** et **audio_quality**, et coupé à la fin de la vidéo. | L'exécution s'arrête : reliez un AUDIO ou passez en Audio Off. |
| `video` | L'audio relié **remplace** celui de la VIDEO, encodé comme pour `video_frames` et coupé à la fin de la vidéo. | Le premier flux audio de la VIDEO est **recopié** tel quel, jusqu'à la fin de la vidéo, avec son propre débit. Il doit déjà être dans l'**audio_codec** choisi ; sinon l'exécution indique de quel codec il s'agit : choisissez ce codec, reliez un AUDIO ou passez en Audio Off. Une VIDEO sans audio arrête l'exécution : passez en Audio Off. Quand la VIDEO elle-même doit être réencodée, son audio passe en AAC. |

**trim_to_audio** et **audio_fade_ms** sont conservés pour les anciens workflows : ils ne s'affichent (en Advanced) que tant qu'ils sont
réglés.

- **trim_to_audio** raccourcit la vidéo à la durée de l'audio quand l'audio est plus court. Il exige `video_frames` : avec une VIDEO,
  l'exécution s'arrête (une VIDEO est enregistrée en entier).
- **audio_fade_ms** applique un fondu de sortie à la fin de l'audio. Il exige un AUDIO relié : l'audio recopié d'une VIDEO ne peut pas
  recevoir de fondu, et l'exécution s'arrête tant que la valeur dépasse 0.

## Régions {#regions}

Les régions se tracent sur la waveform sous le lecteur, comme dans [Load Video](#doc/nodes/NexusTools_LoadVideo#regions), et décident de
ce que garde le fichier. Elles se tracent sur le dernier résultat : la waveform et le lecteur montrent alors la vidéo **avant** les
régions (si ce résultat a été découpé, le node lit une copie non découpée que l'exécution a écrite dans le dossier temporaire), si bien
que les régions restent là où vous les avez tracées.

| Sur la waveform | Ce que ça fait |
| --- | --- |
| Glisser sur une zone vide | Trace une région. Tracez-en autant que nécessaire. |
| Glisser un bord / l'intérieur | La redimensionne / la déplace. Lecture arrêtée, un bord que vous approchez de la tête de lecture s'aimante sur le début de l'image affichée. |
| **Suppr** (Delete) / **Retour arrière** (Backspace) (après un appui sur une région) | Supprime cette région. |
| Appui sur une région | La sélectionne : ses deux poignées passent en rouge carmin. |
| **Start** / **End** (sous les boutons, une région sélectionnée) | Ses bords, affichés sous la forme **0:03.719** (minutes:secondes) : tapez **1:05.250** ou une valeur en secondes (**65.25**), puis **Entrée** (quitter le champ valide aussi) ; **Échap** rétablit la valeur. **↑** / **↓**, ou la molette sur le champ actif, font varier le chiffre situé après le curseur (1 s, puis 100, 10 ou 1 ms). Une valeur qui dépasse une région voisine ou la fin s'y arrête (bordure ambre) ; un Start placé après son End, ou un End placé avant son Start, est refusé (bordure rouge). |
| **Reset** (la gomme) | Supprime toutes les régions. |
| Clic | Dans une région : lit à partir d'elle (pendant la lecture : y saute ; dans la région en cours : pause). Ailleurs : lecture / pause. |
| **Loop** (à côté de Play) | FULL : la région sélectionnée, sinon toute la vidéo. TRIM / MERGE : tout le résultat ; un double-clic sur une région la boucle seule, un clic revient au résultat entier. |
| Glisser le triangle de la tête de lecture | Se déplace dans la vidéo. Vous pouvez aussi saisir le temps dans le champ **▼ 0:00.000**, ou le faire varier avec **↑** / **↓** ou la molette. |

Chaque modification est une étape d'Undo ; les régions sont enregistrées avec le workflow. **FULL | TRIM | MERGE**, sous la waveform,
fonctionne comme dans Load Video :

| Mode | Le fichier |
| --- | --- |
| **FULL** | Toute la vidéo. Hors des régions, la ligne **Outside regions** décide : **Video** Black ou Keep, **Audio** Mute ou Keep. |
| **TRIM** | Du début de la première région à la fin de la dernière ; images noires et silence entre les régions. |
| **MERGE** | Les régions mises bout à bout : aucune image noire, aucun silence, aucune image répétée aux raccords. |

Les quatre combinaisons de FULL : **Black + Mute** (noir et silence hors des régions), **Keep + Mute** (l'image continue, le son
s'arrête), **Black + Keep** (image noire, le son continue), **Keep + Keep** (la vidéo d'origine : pratique pour comparer, les régions
restent). La ligne Outside regions s'affiche en FULL tant qu'il existe une région ; sinon, ses valeurs sont gardées.

- **Aucune région** (et FULL Keep + Keep) : le fichier est celui que Save Video a toujours produit, rien n'est coupé.
- Les régions qui se touchent ou se chevauchent sont fusionnées. Des régions tracées dont aucune ne contient d'image arrêtent
  l'exécution avec un message : retracez-les, ou supprimez-les.
- Chaque région devient un nombre entier d'images, avec l'arrondi de Load Video. En MERGE, le son de chaque région commence exactement
  sur sa première image : le son et l'image restent synchrones à chaque raccord, quelle que soit la fréquence d'images.
- **audio_fade_ms** applique une seule fois un fondu de sortie à la fin de l'audio du fichier, après les régions (sans région, il
  fonctionne comme avant).
- Le lecteur montre ce que contiendra le fichier : l'image passe au noir hors des régions (FULL Video Black, TRIM, et MERGE, où ces passages ne sont pas dans le fichier) et le son y est coupé (FULL Audio Mute, TRIM) ; Play couvre toute la vidéo en FULL et l'étendue des régions en TRIM, et MERGE saute les blancs. À l'intérieur des régions, l'image est celle de la source.
- Les régions s'appliquent à la prochaine exécution en **Pass**, et à un aperçu en attente quand vous appuyez sur **Save** (voir plus
  bas). Une exécution en **Pause** produit toujours l'aperçu de la vidéo entière et le démarre sans région : tracez-les sur cet aperçu
  (le mode et les choix Outside regions restent).
- En TRIM et en MERGE, tracer, déplacer ou redimensionner une région place la tête de lecture (et l'image) au début de cette région ; supprimer la région située sous la tête de lecture la place sur une des régions restantes. En FULL, la tête de lecture ne bouge pas.
- Une VIDEO avec des régions est décodée puis encodée une fois avec les codecs du node ; son audio est encodé avec **audio_codec** (il
  ne peut pas être découpé s'il est recopié). Qualité : une VIDEO est déjà compressée -- le fichier en est un encodage de plus, comme
  tout réencodage.

## Pause et Pass {#pause-and-pass}

Pause ne fonctionne que dans le workflow principal : un Save Video en Pause à l'intérieur d'un subgraph est refusé au moment où le
workflow est mis en file d'attente.

**Pause | Pass**, juste après filename (après le filename builder en Advanced), choisit ce qu'une exécution fait de la vidéo, comme le
Pause | Pass de Speaker Diarization :

- **Pass** enregistre aussitôt la vidéo dans le dossier de sortie de ComfyUI, et le workflow continue. Chaque exécution produit un
  nouveau fichier.
- **Pause** produit la vidéo une seule fois, dans le dossier temporaire (temp) de ComfyUI, comme aperçu à vérifier dans le lecteur. Les
  nodes situés après Save Video ne s'exécutent pas encore, et une notification vous signale que le node attend (réglage
  **Notifications** du node : Global ou ses propres réglages).
- **Save** (le bouton bleu de la rangée de boutons : `[Open] [Save] [Download] [Fullscreen]`) apparaît tant qu'un aperçu attend. Il enregistre ce même aperçu tel quel dans le dossier de sortie (sans
  nouvel encodage), nommé avec prefix, filename et le compteur suivant, comme Pass l'aurait nommé ; puis le workflow reprend : les
  nodes situés après Save Video s'exécutent, et ses sorties pointent vers le fichier enregistré. Pass et Save n'envoient jamais de
  notification.
- Pendant que l'aperçu attend, les **régions**, le mode et les choix Outside regions peuvent aussi changer : Save les applique tels
  qu'ils sont au moment où vous appuyez. S'ils ne changent rien à l'aperçu, Save le copie tel quel (au bit près, même renommé). S'ils
  changent quelque chose, Save refait le fichier, une seule fois, à partir de la **source gardée par la Pause** -- jamais à partir de
  l'aperçu compressé :
  - `video_frames` : une copie sans perte des images, écrite à côté de l'aperçu dans le dossier temporaire de ComfyUI pendant que
    l'exécution produit l'aperçu. Elle prend de la place sur le disque -- environ 0,75 à 2,5 Mo par image en 1080p, soit 1 à 4 Go par
    minute à 24 i/s -- et un peu plus de temps d'exécution. Si le dossier temporaire manque de place (ou se remplit), l'aperçu est tout
    de même produit, sans cette copie : Save garde alors l'aperçu tel quel et refuse les régions modifiées avec un message (relancez
    plutôt l'exécution).
  - `video` : la VIDEO elle-même, telle que l'exécution l'a écrite (avec ses propres flux s'ils ont pu être recopiés) : Save encode une
    seule fois à partir d'elle.
  - La copie est supprimée une fois l'aperçu enregistré, et quand une exécution plus récente du node ou la suppression du node libère
    l'aperçu. Si un Save échoue, la copie reste, pour que vous puissiez réessayer Save. Ce qui reste est effacé au redémarrage de
    ComfyUI (comme le dossier temporaire).
- Pendant que l'aperçu attend, **prefix**, **filename** et **digits** peuvent encore changer : Save nomme le fichier avec leurs valeurs
  au moment où vous appuyez, avec les mêmes règles, jetons et compteur qu'une exécution -- `{date}` / `{time}` étant alors le moment du
  Save, les autres jetons ceux de la vidéo. Une partie reliée par un lien (le socket `filename`, un prefix relié) garde la valeur reçue
  par l'exécution en pause : ce à quoi elle est reliée n'est pas réexécuté. Sans modification, le fichier prend le nom que l'exécution
  lui a donné. Le conteneur, les codecs, la qualité et les réglages audio restent ceux de l'exécution en pause : ils s'appliquent à
  l'exécution suivante.
- **Open** et **Download** ne font qu'afficher ou copier la vidéo : ils n'enregistrent pas l'aperçu, et le workflow continue d'attendre
  jusqu'au Save.
- Pour changer plutôt la vidéo, modifiez le workflow et relancez-le : le nouvel aperçu remplace celui qui attend.
- Un aperçu n'attend que tant que ComfyUI et la page restent ouverts : le dossier temporaire est vidé au redémarrage de ComfyUI, et une
  page rechargée n'a plus rien en attente.
- Si un node situé après Save Video a besoin de données venant d'avant lui (par exemple le même audio venant d'un Load Audio), Save ne
  peut pas l'exécuter sans le workflow et le signale : relancez le workflow en Pass.

Les workflows gardent leur réglage : Pass est enregistré sous `save` et Pause sous `preview` dans le `save_mode` du node.

## Lecteur {#player}

Le lecteur montre le dernier fichier enregistré par le node ; avant la première exécution, c'est un cadre vide. Sous l'image :

- **Play / Pause**, **Loop**, **Sound** (coupe le son du lecteur seulement, jamais celui du fichier enregistré), le temps de la tête de
  lecture et **Fullscreen**.
- La **waveform** de l'audio de la vidéo (avant les [régions](#regions)) lui sert de timeline -- la waveform de Load Audio, 90 px, dans la Waveform Color globale (*Settings >
  NexusTools > Load Audio > Waveform Color*). Un clic dans une région lance la lecture à partir d'elle ; ailleurs, il lance ou met en
  pause la lecture (un cinquième de seconde plus tard, pour qu'un double-clic ne soit pas aussi compté comme un clic) ; faites glisser
  le triangle de la tête de lecture pour la déplacer et vous déplacer dans la vidéo. Pendant le glissement, l'image suit et, avec Sound
  activé, de courts fragments de l'audio sont joués ; quand vous relâchez, la vidéo ne reprend la lecture que si elle était en cours
  avant. Avec Audio Off, la timeline est une ligne plate avec **No audio**.
- **Open** (l'icône de dossier) ouvre le fichier dans le lecteur vidéo par défaut de l'ordinateur sur lequel tourne ComfyUI.
- **Download** (l'icône de flèche) enregistre une copie. Si le navigateur le propose, une boîte de dialogue « Enregistrer sous » vous laisse choisir le dossier et
  le nom, et demande confirmation avant de remplacer un fichier ; sinon, le navigateur le télécharge dans son dossier de téléchargements.

Certains navigateurs ne savent pas lire tous les fichiers (par exemple H.265 ou MKV) : le lecteur le signale, et Open ou Download
fonctionnent toujours.

## Standard et Advanced {#standard-and-advanced}

Les boutons **Standard** / **Advanced**, empilés à droite des lignes Start / End et Outside regions, passent de l'un à l'autre ; le mode actuel est allumé.

- **Standard** : fps (masqué tant que `video` est reliée), prefix, le champ Filename, Pause | Pass, et les sorties video, audio,
  video_frames, filename.
- **Advanced** : en plus container, video_codec, Audio, audio_codec, audio_quality (les lignes audio avec Audio On), digits, le
  filename builder, et les sorties filename_ext, duration, fps, width, height, frame_count, source_video.

Les sorties gardent leur numéro (voir le tableau plus bas) dans les deux vues : Standard en masque simplement certaines.

Un socket relié n'est jamais masqué : le node reste en Advanced tant que l'un de ses sockets du mode Advanced est relié.

![Save Video en mode Advanced : le filename builder, le conteneur, les codecs, Audio, digits et toutes les sorties](asset/help/nodes/nexustools_save_video_02_main_advanced.webp)

## Réglages {#settings}

Le bouton ⚙ regroupe tous les réglages de ce node, et **Save as default** en fait le point de départ de chaque nouveau node Save Video :

- **File name** : Prefix, Filename, Digits.
- **Workflow** : Behavior, Pause ou Pass.
- **Format** : Container, Video codec.
- **Audio** : Audio On / Off, Audio codec, Audio quality (les lignes de codec et de qualité se masquent avec Audio Off ; leurs valeurs
  restent).
- **Metadata** : **Embed Workflow** (activé par défaut) enregistre ce workflow dans chaque fichier sauvegardé : déposez un MP4 sur
  ComfyUI pour rouvrir le workflow (si un loader NexusTools est choisi pour la vidéo dans Drag & Drop, maintenez Ctrl pendant le dépôt).
  Un MKV le contient aussi, mais ComfyUI n'ouvre pas les fichiers MKV. Un aperçu ne le contient jamais : son Save y intègre le workflow
  tel qu'il est au moment du clic. Désactivé : aucun workflow dans le fichier.
- **Notifications** : Global (les réglages NexusTools) ou Custom, les réglages propres à ce node, comme sur le Speaker : **Beep** (avec
  son son) ou **Beep Visual** (avec son effet et sa couleur), un seul à la fois, ou aucun.
- **Node** : View, Standard ou Advanced.

**Save** les applique à ce node ; **Reset** affiche vos valeurs par défaut enregistrées, **Factory reset** les valeurs d'usine (Pass,
Standard). Rien ne change tant que vous n'avez pas enregistré. Les notifications ne font pas partie des valeurs par défaut : un nouveau
node, Reset et Factory reset utilisent Global.

![Le panneau Save Video Settings : File name, Workflow, Format, Audio, Metadata, Notifications et Node](asset/help/nodes/nexustools_save_video_03_settings.webp)

## Sorties {#outputs}

| # | Sortie | Type | Valeur |
| --- | --- | --- | --- |
| 0 | video | VIDEO | Le fichier enregistré |
| 1 | audio | AUDIO | L'audio du fichier (audio relié : avec son fondu et coupé à la fin de la vidéo ; audio recopié d'une VIDEO : jusqu'à la fin de la vidéo ; avec des régions : tel que les régions l'ont produit) ; rien avec Audio Off |
| 2 | video_frames | IMAGE | Les `video_frames` reliées, transmises sans modification |
| 3 | filename | STRING | Le nom du fichier sans extension |
| 4 | filename_ext | STRING | Le nom du fichier avec extension |
| 5 | duration | FLOAT | Durée de la vidéo en secondes |
| 6 | fps | FLOAT | Fréquence d'images |
| 7 | width | INT | Largeur de l'image |
| 8 | height | INT | Hauteur de l'image |
| 9 | frame_count | INT | Nombre d'images |
| 10 | source_video | VIDEO | La `video` reliée, transmise sans modification |

`video_frames` et `source_video` transmettent la source exactement telle qu'elle est arrivée : les mêmes images ou la même VIDEO,
jamais copiées, décodées, converties ni découpées (`trim_to_audio` ne raccourcit que le fichier enregistré, si bien que `frame_count`
peut alors être inférieur au nombre d'images transmises). Seule la sortie de la source reliée transporte quelque chose ; l'autre est
indisponible. Après un **Save** d'un aperçu en pause (Continue), les deux sont indisponibles : la source n'est plus là. Une sortie
indisponible ne fait rien tant qu'elle n'est pas reliée ; reliée, elle n'arrête que les nodes qui la lisent, avec un message qui en
donne la raison (relancez en Pass pour l'utiliser). `video` (0) est toujours le fichier enregistré.

Depuis V175, les sorties suivent l'ordre des entrées (video, audio, video_frames, filename, puis les autres) : un workflow enregistré avant garde chaque lien sur la même sortie.

## Anciens workflows {#older-workflows}

Un workflow enregistré avec une ancienne version de Save Video se charge sans changement : son **filename_prefix** devient **prefix**
(avec son lien, s'il en a un), filename est vide, et le node continue de produire des fichiers MP4 / H.264 avec un audio AAC à 128 kbps,
nommés comme avant. Audio est sur On si son entrée audio était reliée, sur Off sinon.
