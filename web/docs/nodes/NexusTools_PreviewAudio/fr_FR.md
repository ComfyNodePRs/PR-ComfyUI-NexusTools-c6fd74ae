# Preview Audio - NexusTools {#preview-audio-nexustools}

Écoutez l'audio à n'importe quel endroit de votre workflow et voyez sa waveform et sa durée, sans enregistrer de fichier.

Servez-vous-en pour vérifier un son avant d'aller plus loin, pour n'en garder que certains passages grâce aux régions, ou pour mettre le workflow en pause jusqu'à ce que le résultat vous convienne. L'audio est transmis au node suivant, en entier ou découpé selon ses régions. Le lecteur lit une copie écrite dans le dossier temporaire (temp) de ComfyUI, que ComfyUI vide à chaque démarrage.

![Preview Audio en Pass : la waveform avec une région, Play, Loop, Keep Regions et FULL | TRIM | MERGE](asset/help/nodes/nexustools_preview-audio_01_main.webp)

## Lecteur {#player}

- **Play / Pause** lance la lecture à partir de la tête de lecture ; la tête de lecture suit la lecture.
- Un **clic** dans une région lance la lecture à partir de cette région (à partir de la tête de lecture si elle s'y trouve déjà) ;
  pendant la lecture, un clic dans une autre région y saute et poursuit la lecture, un clic dans la région en cours la met en pause. Un
  clic hors des régions lance ou met en pause la lecture à partir de la tête de lecture. Un clic n'agit qu'un cinquième de seconde plus
  tard, pour qu'un double-clic ne soit pas aussi compté comme un clic.
- La tête de lecture se déplace avec son **triangle** : faites-le glisser et vous entendez l'audio à l'endroit où il passe. Vous pouvez
  aussi saisir son temps dans le champ **▶ 0:00.000** de la dernière ligne, ou le faire varier avec **↑** / **↓** ou la molette, comme
  dans Start / End ; **Échap** la ramène à sa position de départ.
- Avant toute exécution, si son entrée vient d'un Load Audio qui affiche un fichier, le lecteur affiche déjà ce fichier.
- Après un rechargement de la page, le dernier aperçu revient, tant que son fichier temporaire existe encore (jusqu'au redémarrage de
  ComfyUI).
- Un batch de plusieurs clips affiche son premier clip ; un audio de plus de deux canaux est lu sur ses deux premiers. La sortie garde
  tous les clips et tous les canaux.
- La waveform est dessinée comme celles de Load Audio et de Save Audio, dans la couleur de waveform partagée ou dans celle de ce node ([Couleur de waveform](#waveform-color)).

## Régions {#regions}

Les régions fonctionnent comme sur Load Audio, sur l'audio que le node a reçu :

- **Faites glisser** sur la waveform pour tracer une région ; tracez-en autant que vous voulez. Faites glisser une région pour la
  déplacer, et ses bords pour la redimensionner. Les régions ne se chevauchent jamais. Lecture arrêtée, un bord que vous approchez de la
  tête de lecture s'aimante sur elle.
- Un appui sur une région la sélectionne (ses deux poignées passent en rouge carmin tant qu'elle est sélectionnée) ; **Suppr** (Delete)
  ou **Retour arrière** (Backspace) supprime la région sélectionnée.
- **Start** / **End** (sous les boutons) : les bords de la région sélectionnée, affichés sous la forme **0:03.719** (minutes:secondes).
  Tapez **1:05.250** ou une valeur en secondes (**65.25**), puis **Entrée** (quitter le champ valide aussi) ; **Échap** rétablit la
  valeur. **↑** / **↓**, ou la molette sur le champ actif, font varier le chiffre situé après le curseur (1 s avant le point, puis 100,
  10 ou 1 ms). Une valeur qui dépasse une région voisine ou la fin s'y arrête (bordure ambre) ; un Start placé après son End, ou un End
  placé avant son Start, est refusé (bordure rouge). Les deux champs sont vides et grisés tant qu'aucune région n'est sélectionnée.
- **Reset** (la gomme) supprime toutes les régions, y compris celles qui se trouvent au-delà de la fin de cet audio, en une seule
  modification. Le mode et le choix Pause | Pass restent tels quels.
- Chaque modification peut être annulée (Ctrl+Z) puis rétablie, et elle est enregistrée avec le workflow.

**FULL | TRIM | MERGE** détermine ce qui sort à la prochaine exécution ou au prochain Continue :

- **FULL** : toute la durée, en silence hors des régions.
- **TRIM** : du début de la première région à la fin de la dernière ; les blancs entre les régions sont silencieux.
- **MERGE** : les régions mises bout à bout, sans les blancs.

Sans région, l'audio sort inchangé, quel que soit le mode. La ligne sous les boutons indique les régions et la durée qu'aura la
sortie.

La dernière ligne donne les canaux, la fréquence d'échantillonnage et la durée de l'audio, par exemple **Stereo · 48 kHz · 0:25.000**
(canaux et fréquence seulement après une exécution), puis le temps de la tête de lecture.

**Keep Regions** (à côté de Loop, enregistré avec le workflow) décide de ce qui se passe quand un autre audio arrive. Désactivé (par
défaut), les régions et la sélection sont effacées. Activé, elles restent aux mêmes temps : une région qui dépasse la nouvelle fin y est
coupée, et une région entièrement au-delà est écartée. La ligne sous les boutons le signale ; si aucune région ne tombe dans l'audio,
l'exécution s'arrête avec un message : faites un **Reset** ou tracez-en de nouvelles. Le même audio une nouvelle fois (une nouvelle
exécution qui donne le même son) ne change rien. L'exécution qui a apporté le nouvel audio a encore utilisé les régions qu'elle avait.
La gomme (**Reset**) désactive aussi Keep Regions.

## Lecture et Loop {#playback-and-loop}

- **Play** lit ce que contiendra la sortie : en FULL tout l'audio, en silence hors des régions ; en TRIM du début de la première région à la fin de la dernière, blancs silencieux compris ; en MERGE les régions seules, sans les blancs. Sans région, il lit tout l'audio. La lecture s'arrête à la fin de ce qu'elle lit.
- **Loop** (le bouton à côté de Play) relance la lecture en boucle au lieu de s'arrêter. En FULL, la boucle porte sur la région
  sélectionnée (un clic en sélectionne une autre), ou sur toute la source si aucune n'est sélectionnée. En TRIM et en MERGE, elle porte
  sur tout le résultat -- du début de la première région à la fin de la dernière, blancs silencieux compris (TRIM), ou les régions l'une
  après l'autre, sans les blancs (MERGE) -- et sélectionner une région n'y change rien. Loop activé, un **double-clic** sur une région
  boucle aussitôt cette seule région ; un clic sur une région revient au résultat entier. Un double-clic ne supprime jamais de région.
  Appuyez sur Play pour arrêter. La boucle suit les bords d'une région pendant que vous les faites glisser ; Loop ne sert qu'à l'écoute :
  l'option n'est pas enregistrée et ne modifie jamais la sortie.

## Pause et Pass {#pause-and-pass}

**Pause | Pass**, comme sur Speaker Diarization et Save Video :

- **Pass** : l'audio est transmis directement, découpé selon ses régions.
- **Pause** : l'exécution s'arrête après Preview Audio. L'audio est dans le lecteur et **Continue** (le ▶ bleu au bout de la rangée de boutons) apparaît ; les nodes suivants attendent.
  Pendant l'attente, vous pouvez modifier les régions et le mode. **Continue** transmet l'audio reçu, découpé selon les régions et le
  mode en vigueur à ce moment-là, et exécute la suite : rien de ce qui précède Preview Audio n'est réexécuté. Chaque Continue repart de
  l'audio reçu. Pause envoie une seule notification, selon son réglage Notifications ; Pass et Continue n'en envoient jamais.

Choisir Pass pendant que le node attend ne change que ce que fera la prochaine exécution. Pause ne fonctionne que dans le workflow
principal : un Preview Audio en Pause à l'intérieur d'un subgraph est refusé au moment où le workflow est mis en file d'attente.

## Réglages {#settings}

Le panneau ⚙ : **Workflow** (Behavior, Pause ou Pass), **Waveform** (la couleur de la waveform, **Global** ou **Custom** : voir
ci-dessous) et **Notifications** (Global, ou les réglages propres à ce node).

**Save** les applique à ce node. **Save as default** fait aussi de ce Behavior celui avec lequel démarre chaque nouveau Preview Audio ;
la couleur de waveform et les notifications ne font pas partie des valeurs par défaut (un nouveau Preview Audio démarre en Global).
**Reset** affiche le Behavior par défaut enregistré, Global et les notifications globales ; **Factory reset** affiche Pass, Global et
les notifications globales. Rien n'est conservé tant que vous n'appuyez pas sur Save, et aucun des deux boutons ne change la Waveform
Color partagée. Le Reset du panneau ne touche pas aux régions (c'est le rôle de la gomme).

![Le panneau Preview Audio Settings : Workflow, Waveform (Custom) et Notifications](asset/help/nodes/nexustools_preview-audio_02_settings.webp)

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
