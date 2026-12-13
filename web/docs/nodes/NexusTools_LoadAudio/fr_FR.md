# Load Audio - NexusTools {#load-audio-nexustools}

Chargez un fichier audio, ou l'AUDIO d'un autre node, voyez sa waveform et écoutez-le.

Servez-vous-en pour ne garder que les passages utiles, par exemple une phrase d'un enregistrement : marquez-les comme **régions**, choisissez leur disposition (**FULL**, **TRIM** ou **MERGE**) et envoyez le résultat au reste du workflow. Le son lui-même n'est pas touché : rien n'est rééchantillonné, mixé ni changé de niveau, et la sortie garde la fréquence d'échantillonnage de la source et tous ses canaux.

![Load Audio en mode Standard : un fichier, sa waveform avec deux régions, Play, FULL | TRIM | MERGE](asset/help/nodes/nexustools_load_audio_01_mode_standard.webp)

## Source {#source}

La ligne `audio` est la source. C'est :

- **soit un fichier** du dossier d'entrée (input) de ComfyUI, choisi dans la liste. Les fichiers audio et les fichiers vidéo (pour leur
  bande-son) y figurent. Ajoutez-en un avec **choose file to upload**, ou déposez un fichier audio sur le node. Un fichier déjà présent
  dans le dossier d'entrée est réutilisé ; un fichier différent dont le nom est déjà pris est enregistré sous `name (1).ext`.
- **soit n'importe quel AUDIO** relié au socket `audio`. La ligne indique alors sa provenance, et le fichier que vous aviez choisi
  revient quand vous le déconnectez. Choisir, importer ou déposer un fichier pendant qu'il est connecté supprime d'abord ce lien.

La waveform s'affiche avant toute exécution quand la source est un fichier, ou un lien venant d'un loader de fichier (comme le Load Audio
natif de ComfyUI). Un audio calculé par d'autres nodes n'est connu qu'une fois le workflow exécuté : la ligne affiche **External Source**
et la waveform apparaît après l'exécution.

Une nouvelle source démarre sans région, puisque les régions que vous aviez tracées appartenaient à l'audio précédent (sauf si
**Keep Regions** est activé, voir plus bas). Recharger le workflow, faire un Undo ou changer d'onglet ne constitue pas une nouvelle
source : les régions restent.

Load Audio s'exécute de nouveau quand son fichier change sur le disque, même sous le même nom.

## Régions {#regions}

Une région est un passage de la source à garder. **Aucune région, c'est la source entière.**

- **Tracer** une région : faites glisser sur une zone vide de la waveform (un déplacement de 5 pixels ou plus est un glisser, pas un
  clic). Ajoutez-en autant que vous voulez.
- La **déplacer** : faites glisser son corps. La **redimensionner** : faites glisser un bord. Les régions ne se chevauchent jamais et ne
  sont jamais fusionnées : une région que vous déplacez ou redimensionnez s'arrête contre ses voisines (deux régions peuvent se toucher).
  Lecture arrêtée, un bord que vous approchez de la tête de lecture s'aimante sur elle.
- La **sélectionner** : appuyez dessus (ses deux poignées passent en rouge carmin tant qu'elle est sélectionnée). **Suppr** (Delete) ou
  **Retour arrière** (Backspace) la supprime alors (la touche n'atteint pas le reste du canvas).
- **Start** / **End** (sous les boutons) : les bords de la région sélectionnée, affichés sous la forme **0:03.719** (minutes:secondes).
  Tapez **1:05.250** ou une valeur en secondes (**65.25**), puis **Entrée** (quitter le champ valide aussi) ; **Échap** rétablit la
  valeur. **↑** / **↓**, ou la molette sur le champ actif, font varier le chiffre situé après le curseur (1 s avant le point, puis 100,
  10 ou 1 ms). Une valeur qui dépasse une région voisine ou la fin s'y arrête (bordure ambre) ; un Start placé après son End, ou un End
  placé avant son Start, est refusé (bordure rouge). Les deux champs sont vides et grisés tant qu'aucune région n'est sélectionnée.
- **Clear** (le bouton gomme) supprime toutes les régions : vous retrouvez la source entière. Un double-clic ne supprime jamais de
  région.
- **Keep Regions** (à côté de Loop, enregistré avec le workflow) : désactivé (par défaut), choisir une autre source efface les régions ;
  activé, elles restent aux mêmes temps (coupées à la fin d'une source plus courte). Un audio relié qui n'est connu qu'après une
  exécution compte comme une autre source quand son son diffère, jamais quand une nouvelle exécution donne le même son. La gomme
  (**Clear**) désactive aussi Keep Regions.
- Chaque modification peut être annulée (Ctrl+Z) puis rétablie, et elle est enregistrée avec le workflow.

Les bords des régions sont arrondis à l'échantillon audio le plus proche (un demi-échantillon est arrondi au-dessus). Une région qui
dépasse la fin de la source (parce qu'un audio relié, ou le fichier sur le disque, est devenu plus court) est coupée à la fin ; une
région entièrement au-delà de la fin ne contient rien (voir [Erreurs](#doc/nodes/NexusTools_LoadAudio#errors)).

## FULL, TRIM et MERGE {#full-trim-and-merge}

Les trois boutons décident de la façon dont les régions deviennent la sortie. Exemple : des régions à 8-12 s, 20-26 s et 40-43 s d'une
source de 60 s :

| Mode | Sortie | Durée |
| --- | --- | --- |
| **FULL** (par défaut) | La timeline de la source telle quelle, en silence hors des régions. | 60 s |
| **TRIM** | Du début de la première région à la fin de la dernière, recalé pour commencer à 0. Les blancs entre les régions restent, en silence. | 35 s |
| **MERGE** | Les régions l'une après l'autre, dans l'ordre de la source, sans blanc. | 13 s |

Sans région, les trois modes donnent la source entière, inchangée. Les pistes du Mixer suivent la même règle, et un Mixer alimenté par
Load Audio affiche sa sélection avant toute exécution.

## Lecture {#playback}

- **Play** (▶) lit ce que contiendra la sortie, à partir de la tête de lecture : en FULL tout le fichier, en silence hors des régions ; en TRIM du début de la première région à la fin de la dernière, blancs silencieux compris ; en MERGE les régions seules, sans les blancs. Appuyez de nouveau pour mettre en pause.
- Un **clic** dans une région lance la lecture à partir de cette région (à partir de la tête de lecture si elle s'y trouve déjà) ;
  pendant la lecture, un clic dans une autre région y saute et poursuit la lecture, un clic dans la région en cours la met en pause. Un
  clic hors des régions lance ou met en pause la lecture à partir de la tête de lecture. Un clic n'agit qu'un cinquième de seconde plus
  tard, pour qu'un double-clic ne soit pas aussi compté comme un clic.
- La tête de lecture se déplace avec son **triangle** : faites-le glisser et vous entendez l'audio à l'endroit où il passe. Vous pouvez
  aussi saisir son temps dans le champ **▼ 0:00.000** au bout de la dernière ligne, ou le faire varier avec **↑** / **↓** ou la molette,
  comme dans Start / End ; **Échap** la ramène à sa position de départ.
- **Loop** (le bouton à côté de Play) relance la lecture en boucle au lieu de s'arrêter. En FULL, la boucle porte sur la région
  sélectionnée (un clic en sélectionne une autre), ou sur toute la source si aucune n'est sélectionnée. En TRIM et en MERGE, elle porte
  sur tout le résultat -- du début de la première région à la fin de la dernière, blancs silencieux compris (TRIM), ou les régions l'une
  après l'autre, sans les blancs (MERGE) -- et sélectionner une région n'y change rien. Loop activé, un **double-clic** sur une région
  boucle aussitôt cette seule région ; un clic sur une région revient au résultat entier. Un double-clic ne supprime jamais de région.
  Appuyez sur Play pour arrêter. La boucle suit les bords d'une région pendant que vous les faites glisser ; Loop ne sert qu'à l'écoute :
  l'option n'est pas enregistrée et ne modifie jamais la sortie.

La lecture fonctionne dès que la waveform est affichée (pour une **External Source** : après une exécution). Elle n'est pas enregistrée
dans le workflow.

## Entrées de début et de durée {#start-and-duration-inputs}

En mode Advanced, deux entrées facultatives remplacent les régions par **une seule** région :

- `start_seconds` seul : l'étendue de vos régions (du premier début à la dernière fin ; la source entière s'il n'y a pas de région) est
  déplacée pour commencer à ce temps et garde sa durée.
- `duration_seconds` seul : l'étendue garde son début et prend cette durée.
- Les deux : la région va exactement de début à début + durée.

La région est coupée à la fin de la source (jamais complétée par du silence), et le mode FULL / TRIM / MERGE s'y applique. Tant que ces
entrées sont reliées, la waveform affiche leur région, qui ne peut pas être modifiée.

[Start Seconds](#doc/nodes/NexusTools_StartSeconds) et [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) sont faits pour elles :
leur valeur s'affiche sur la waveform avant toute exécution, et leur propre valeur ne peut pas dépasser la durée de la source (une valeur
reçue sur `value_in` est transmise telle quelle, puis coupée à la fin de la source). Chacun n'alimente que sa propre entrée : relier
Start Seconds à `duration_seconds` (ou l'inverse) est refusé. Un Primitive Float s'affiche lui aussi avant l'exécution ; une valeur
calculée par n'importe quel autre node (y compris un node Seconds en mode Input alimenté par un tel node) n'est connue qu'après une
exécution.

Quand la source change (un autre fichier, ou un lien vers un autre fichier connu), un Start Seconds relié est remis à 0 et un Duration
Seconds prend la nouvelle durée -- sauf si ce node Seconds alimente aussi un autre loader.

## Sorties {#outputs}

| Sortie | Type | Valeur |
| --- | --- | --- |
| `audio` | AUDIO | La sélection, tous canaux compris. |
| `filename` | STRING | Le nom du fichier sans extension ; vide pour un AUDIO relié. |
| `filename_ext` | STRING | Le nom du fichier avec extension ; vide pour un AUDIO relié. |
| `seconds` | FLOAT | La durée de `audio`. |
| `left` | AUDIO | Le canal 1 de `audio`, en mono. |
| `right` | AUDIO | Le canal 2 de `audio`, en mono (de nouveau le canal 1 pour une source mono). |
| `start_seconds` | FLOAT | Le point de la source où commence `audio` : 0 en FULL, le début de la première région en TRIM et MERGE. |
| `end_seconds` | FLOAT | Le point de la source où finit `audio` : la fin de la source en FULL, la fin de la dernière région en TRIM et MERGE. |
| `source_seconds` | FLOAT | La durée de la source entière. |
| `channels` | INT | Le nombre de canaux de la source. |
| `sample_rate` | INT | La fréquence d'échantillonnage de la source. |

En MERGE, les blancs disparaissent : `seconds` est donc plus court que `end_seconds` - `start_seconds`.

### Standard et Advanced {#standard-and-advanced}

**Standard** n'affiche que les sorties `audio` et `filename` ; **Advanced** affiche toutes les sorties et les deux entrées de début / de
durée. Le bouton **STD | ADV** (à droite des boutons et de Start / End ; le mode actuel est allumé) passe de l'un à l'autre ; les sorties gardent leur numéro dans les deux modes. Un socket du mode Advanced relié n'est jamais masqué : le node reste en
Advanced, et **Disconnect Advanced** ne supprime que ces liens (les liens `audio` et `filename` restent).

![Load Audio en mode Advanced : les entrées start_seconds / duration_seconds et toutes les sorties](asset/help/nodes/nexustools_load_audio_02_mode_advanced.webp)

## Erreurs {#errors}

- **the regions hold no sample** : toutes les régions sont hors de la source (par exemple quand un audio relié, ou le fichier sur le
  disque, est devenu plus court ; choisir un autre fichier efface les régions, sauf si Keep Regions est activé). Effacez-les ou
  retracez-les.
- **the selection ... is empty or outside** : `start_seconds` est à la fin de la source ou au-delà, ou `duration_seconds` vaut 0.
- **the regions ... overlap** : possible uniquement avec des régions écrites à la main dans le fichier du workflow.

## Réglages {#settings}

Le panneau ⚙ regroupe les réglages propres à ce node :

- **Waveform** : la couleur de la waveform, **Global** ou **Custom** ([Couleur de waveform](#waveform-color) ci-dessous).
- **Outputs** : Standard ou Advanced, et **Disconnect Advanced**.

**Save** les applique à ce node. **Save as default** les enregistre sur ce node, puis écrit les réglages globaux de Load Audio : le
**Default Output Mode** avec lequel démarre chaque nouveau Load Audio et, si le node est en Custom, sa couleur comme Waveform Color
partagée (le node lui-même reste en Custom). Un nouveau Load Audio démarre en Global. **Reset** affiche les réglages globaux (Global, le
Default Output Mode) jusqu'à ce que vous enregistriez. **Factory reset** remet aussitôt la Waveform Color partagée à `#6FB3FF`
(enregistrée, pour tous les nodes en Global) et remet ce node en Global (enregistré : **×** ne l'annule pas) ; le mode de sortie d'usine,
Standard, reste affiché jusqu'à ce que vous enregistriez.

![Le panneau Load Audio Settings : couleur de waveform et Outputs](asset/help/nodes/nexustools_load_audio_03_settings.webp)

### Couleur de waveform {#waveform-color}

La ligne Waveform du panneau ⚙ affiche **Global** ou **Custom**, puis la pastille de couleur :

- **Global** : le node dessine dans la Waveform Color partagée (*Settings > NexusTools > Load Audio > Waveform Color*). Sa valeur
  d'usine est `#6FB3FF`, mais vous avez pu la changer à cet endroit. Un changement de la couleur partagée s'applique aussitôt à tous les
  nodes en Global.
- **Custom** : le node a sa propre couleur. Cliquez sur la pastille : le sélecteur de couleur s'ouvre aussitôt, et choisir une autre
  couleur en fait la couleur propre de ce node -- rien à activer au préalable. Ouvrir puis fermer le sélecteur sans choisir d'autre
  couleur ne change rien. Un changement de la couleur partagée ne s'applique pas à un node en Custom.
- **Use global color** (affiché en Custom seulement) : retire la couleur propre de ce node ; la waveform reprend aussitôt la couleur
  partagée. La couleur partagée elle-même n'est pas modifiée.

La waveform prend la couleur pendant que vous la choisissez. Elle n'est conservée que par **Save** (ou **Save as default**) ; fermer le
panneau avec **×** rend au node la couleur qu'il avait. La couleur propre du node est enregistrée avec le workflow.

## Anciens workflows {#older-workflows}

Un workflow enregistré avec l'ancienne sélection unique Start / End se charge avec les mêmes échantillons : pas de sélection devient pas
de région, en FULL ; une sélection devient une région, en TRIM.

`regions` et `timeline_mode` se règlent uniquement sur le node et n'ont pas de socket d'entrée. Le lien qu'un ancien workflow avait sur
l'un d'eux est conservé et remplace toujours la valeur réglée sur le node : un avertissement le signale au chargement du workflow.
Supprimez ce lien pour pouvoir de nouveau modifier le node.
