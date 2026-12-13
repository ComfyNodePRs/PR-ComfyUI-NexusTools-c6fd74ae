# Start Seconds - NexusTools {#start-seconds-nexustools}

Réglez un temps de début en secondes, avec des boutons, un curseur ou un champ numérique, et envoyez-le à [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) ou à [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) pour choisir où ils commencent.

Sa sortie `start_seconds` est un simple nombre (FLOAT) : elle fonctionne donc aussi avec n'importe quelle autre entrée FLOAT. En mode d'affichage **Input**, la valeur peut venir à la place du socket `value_in`. La valeur est enregistrée avec le workflow et envoyée telle quelle : le node ne calcule rien.

## Régler la valeur {#setting-the-value}

Le node affiche la valeur dans l'un des trois **modes d'affichage**, choisi dans son panneau ⚙ :

| Mode | Ce qu'affiche le node |
| --- | --- |
| **Buttons** (par défaut) | Des boutons de preset (valeurs d'usine : 0, 1, 2, 5, 10, 20 s) et un champ numérique. Le bouton de la valeur actuelle est mis en surbrillance. |
| **Slider** | Un curseur et un champ numérique. |
| **Input** | Le champ numérique seul, avec le socket `value_in` actif (voir plus bas). |

Dans tous les modes, vous pouvez saisir une valeur dans le champ, ou y appuyer sur **Flèche haut** / **Flèche bas** pour la modifier
d'un **Step** (pas quand un lien fixe la sortie). Une valeur ne descend jamais sous le **Min** du panneau ⚙ (0 s par défaut) et n'a pas
de limite haute, hormis la durée du fichier décrite [plus bas](#when-it-feeds-a-load-audio-or-a-load-video). Les valeurs sont
conservées à la microseconde près.

![Start Seconds en mode Buttons : les boutons de preset et le champ numérique](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![Start Seconds en mode Slider](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![Start Seconds en mode Input : le champ numérique seul](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## Le socket value_in {#the-value-in-socket}

Le node a un socket d'entrée, `value_in` (FLOAT), affiché dans tous les modes :

- Mode **Input** : une valeur reliée à `value_in` devient la sortie. Le champ passe en lecture seule et affiche cette valeur, ou reste
  vide avec **at run** quand la valeur n'est connue qu'à l'exécution du workflow. Si rien n'est relié, c'est le champ numérique qui
  sert.
- Modes **Buttons** et **Slider** : le socket est **inactif**, et son libellé l'indique. Une nouvelle connexion est refusée avec un
  message. Un lien créé en mode Input est conservé quand vous changez de mode, jamais déconnecté, mais il est ignoré : le node fournit sa
  propre valeur, et le node qui alimente le lien ne s'exécute pas pour lui.

Deux liens sont toujours refusés : celui qui vient d'un [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (un début et une
durée croisés), et celui qui créerait une boucle (ce node alimentant, directement ou non, le node qu'il lirait). Un Start Seconds peut
lire un autre Start Seconds.

Un Load Audio ou un Load Video alimenté par un node en mode Input affiche en aperçu la valeur reliée quand elle est connue avant
l'exécution (un autre node Seconds, un Primitive Float) ; sinon, il indique que la sélection sera fixée à l'exécution. Choisir un autre
fichier sur ce loader ne modifie jamais un node dont la valeur vient de `value_in`.

**Anciens workflows.** Avant l'arrivée de `value_in`, un lien pouvait être branché sur la valeur cachée du node. Si ce lien vient d'un
FLOAT qui n'est ni un Duration Seconds ni pris dans une boucle, il passe sur `value_in` et le node bascule en mode Input : l'exécution
donne le même résultat. Tout autre lien de ce type reste en place et fixe toujours la sortie, et un message nomme le node à l'ouverture
du workflow : supprimez le lien, puis reliez-vous à `value_in` en mode Input.

## Quand il alimente un Load Audio ou un Load Video {#when-it-feeds-a-load-audio-or-a-load-video}

Quand le node est relié à l'entrée `start_seconds` d'un Load Audio ou d'un Load Video (directement ou par des Reroutes) et que la durée
du fichier est connue, cette durée devient la plage du node (la plus courte s'il alimente plusieurs loaders) :

- le curseur s'arrête à cette durée ;
- les boutons de preset qui la dépassent sont désactivés ;
- le champ ne peut pas la dépasser (une valeur reçue sur `value_in` est transmise telle quelle) ;
- une valeur enregistrée plus longue que le fichier est affichée et envoyée comme la durée du fichier, mais la valeur enregistrée
  elle-même est conservée : un fichier plus long la retrouve.

Quand un autre fichier est choisi sur le Load Audio ou le Load Video qu'il alimente, le node revient à 0, sauf s'il alimente aussi un
autre de ces loaders : il reste alors tel quel. Ouvrir un workflow ne le modifie jamais.

Start Seconds ne se relie qu'à une entrée `start_seconds` de Load Audio ou de Load Video : un lien vers leur `duration_seconds` est
refusé (utilisez-y [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)).

## Réglages {#settings}

Le panneau ⚙ contient les réglages propres à ce node :

- **Display mode** : Buttons, Slider ou Input. Appliqué aussitôt.
- **Button color** : la couleur du bouton de preset sélectionné, ou **Use NexusTools default** (la **NexusTools Default Color** de
  *Settings > NexusTools > Appearance*, suivie en direct). Appliqué aussitôt.
- **Slider** : **Min**, **Max** (valeurs d'usine : de 0 à 20 s) et **Step** (valeur d'usine : 0,1 s). Max ne s'applique que tant
  qu'aucune durée de fichier de Load Audio / Load Video n'est connue.
- **Preset buttons** : les valeurs des boutons, dans l'ordre de votre choix. **Add** ajoute la valeur actuelle du node ; chaque ligne
  peut être montée, descendue ou supprimée.

**Save** applique le panneau à ce node. **Save as default** fait aussi de ces réglages le point de départ de chaque nouveau node Start
Seconds. **Reset** affiche vos valeurs par défaut enregistrées et **Factory reset** les valeurs d'usine ; les deux laissent le mode
d'affichage et la couleur des boutons tels quels, et rien ne change tant que vous n'enregistrez pas. Max doit être supérieur à Min, et
Step supérieur à 0 ; sinon, le panneau le signale et n'enregistre pas.

![Le panneau Settings de Start Seconds : Display mode, Button color, Slider et Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
