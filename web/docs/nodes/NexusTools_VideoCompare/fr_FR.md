# Video Compare - NexusTools {#video-compare-nexustools}

Comparez deux vidéos dans un seul lecteur synchronisé, puis transmettez l'une d'elles, entière.

Servez-vous-en pour choisir entre deux versions d'un clip : deux rendus, deux réglages, deux prises. La vidéo A est la référence : elle fixe
le format d'image et l'origine du temps. B doit avoir le même format d'image (à 1 % près) ; sa résolution, sa fréquence d'images et sa durée
peuvent différer. Deux vidéos de formats d'image différents arrêtent l'exécution avec un message. Le lecteur lit des copies écrites dans le
dossier temporaire (temp) de ComfyUI, que ComfyUI vide à chaque démarrage. Rien de ce que vous faites dans le lecteur ne modifie la sortie.

![Video Compare en Pass : la ligne Send, le wipe, les deux waveforms, la ligne Offset B et le grand sélecteur A | B](asset/help/nodes/nexustools_video_compare_01_main.webp)

## Entrées {#inputs}

Chaque côté, A et B, a besoin d'une source d'image : **video_a** (une VIDEO) ou **video_frames_a** (un lot IMAGE), et en option
**audio_a** (un AUDIO). De même pour B.

- **VIDEO** : transmise exactement telle qu'elle est arrivée.
- **VIDEO + AUDIO** : les images de la VIDEO, à sa propre fréquence d'images, avec l'AUDIO à la place de son son.
- **IMAGE + AUDIO** : une vidéo faite des images à **fps_a** / **fps_b**, avec l'AUDIO.
- **IMAGE** seule : la même chose, sans son.

Une VIDEO et une IMAGE du même côté, ou un AUDIO sans image, arrêtent l'exécution avec un message. Rien n'est coupé, bouclé, étiré ni
rééchantillonné. Quand un AUDIO est plus long que ses images, il reste entier dans la VIDEO transmise, mais ComfyUI arrête le son à la
dernière image quand la vidéo est enregistrée ; la ligne sous le lecteur l'indique. Un côté VIDEO + AUDIO décode toutes les images en
mémoire : gardez les clips longs en VIDEO seule.

## Modes d'affichage {#display-modes}

La deuxième ligne choisit comment les images sont comparées :

- **Wipe ↔** / **Wipe ↕** : A d'un côté d'un séparateur, B de l'autre. Faites glisser sur l'image pour déplacer le séparateur.
- **Side** / **Stack** : A et B côte à côte, ou l'un au-dessus de l'autre.
- **Overlay** : B sur A, à moitié transparent. Faites glisser sur l'image pour régler l'opacité de B.
- **Diff** : la différence entre A et B : noir là où elles sont identiques.
- **A/B** : une seule vidéo à la fois, basculée avec le grand sélecteur **A** | **B**.

Un clic sur l'image lance ou met en pause la lecture ; un glisser ne fait que déplacer le séparateur ou régler l'opacité, il ne lance ni
n'arrête jamais la lecture. Les libellés **A** et **B** repèrent chaque vidéo ([Réglages](#settings)) ; un petit haut-parleur marque celle que vous
entendez. Le plein écran (l'icône carrée) n'affiche que l'image. **Waveform** | **Mini** (à droite de la ligne de transport) : Mini remplace les waveforms
et la ligne de transport par une ligne de lecteur compacte (lecture, barre de position, temps, volume, plein écran) et donne leur place à
l'image. En basculant, la tête de lecture et l'état de lecture sont conservés.

## Image et son {#picture-and-sound}

**Compare** choisit ce que vous comparez :

- **Both** : images et son. **Hear Auto** joue le son du côté que l'image montre le plus : le côté le plus grand d'un wipe, B à partir de 50 %
  d'opacité en Overlay, la vidéo affichée en A/B, A dans les autres cas. **Hear A** / **Hear B** le remplacent.
- **Video** : les modes d'affichage comparent les images ; le son reste du côté choisi dans Hear (A en Auto).
- **Audio** : une seule image (**Show A** / **Show B**) pendant que Hear change le son. Avec **Wipe ↔** ou **Wipe ↕**, le séparateur reste sur cette image : faites-le glisser au-delà du milieu pour entendre A ou B.

Le grand sélecteur **A** | **B** (en bas à droite) bascule ce que le mode permet de basculer : l'image et le son en A/B, le son dans les
autres modes (les compositions wipe, side, stack, overlay et diff restent telles quelles). En Compare Video, il ne bascule l'image qu'en
A/B ; en Compare Audio, seulement le son (Show choisit l'image). Un son choisi avec le sélecteur remplace Hear Auto jusqu'à ce que vous
appuyiez de nouveau sur Auto. Le sélecteur ne sert qu'à l'aperçu : il ne transmet jamais rien et ne change jamais le choix de Pass.

Un seul son est joué à la fois ; le changement est instantané, sans relancer la lecture. Une vidéo sans audio ne peut pas être écoutée, et sa
waveform l'indique. **Match** (Volume Match) abaisse le côté le plus fort au niveau du plus faible, pour l'écoute seulement. Les curseurs à
côté des waveforms règlent le volume d'écoute de chaque côté.

La petite icône de niveau signale **Match** : il égalise le volume d'écoute des deux vidéos sans modifier l'audio d'origine.

## Timeline, waveforms et régions {#timeline-waveforms-and-regions}

Les deux waveforms, **A** en haut et **B** en bas, partagent une timeline, une tête de lecture et un jeu de régions, et les deux lecteurs
suivent les mêmes régions et la même boucle. Elles fonctionnent comme sur Load Audio : un clic lance ou met en pause la lecture (dans une
région : la lance depuis celle-ci), faites glisser le triangle de la tête de lecture, tracez, déplacez, redimensionnez et supprimez des
régions sur l'une ou l'autre waveform. **FULL** | **TRIM** | **MERGE** choisissent ce qui est joué : FULL toute la timeline, silencieuse
hors des régions ; TRIM du début de la première région à la fin de la dernière, les intervalles silencieux ; MERGE les régions bout à bout.
**Loop** répète la région sélectionnée en FULL, tout le résultat en TRIM et MERGE ; un double-clic sur une région la boucle seule. Les
régions ne servent qu'à écouter et à regarder : Send transmet toujours la vidéo entière.

La ligne de transport comporte aussi **◀|** / **|▶** (une image de A), la vitesse (de 0,25× à 2×, pour les deux vidéos), le temps de la
tête de lecture et la gomme (supprime toutes les régions).

## Offset {#offset}

**Offset B** décale B, image et son ensemble, par rapport à A : **+** B commence plus tard, **−** B commence plus tôt. Appuyez sur
**Offset B** et faites glisser la waveform B vers la gauche ou la droite : l'offset, la waveform et la lecture suivent pendant le glisser.
Tant qu'Offset B est actif, la waveform B ne fait que se déplacer : elle ne lance pas la lecture, ne change pas la position et ne modifie
pas les régions ; appuyez de nouveau sur Offset B pour revenir. **Move** : **−1f** / **+1f** (une image de B, à la fréquence d'images
propre de B), **−10ms** / **+10ms**. **Reset Offset** le remet à 0.

La timeline va du premier début à la dernière fin : là où une vidéo n'existe pas (avant son début, après sa fin), son image est noire et
elle est silencieuse. Modifier l'offset ne déplace, ne coupe et ne supprime jamais les régions : elles gardent leur place dans le temps.

La ligne sous le lecteur donne la taille, la fréquence d'images, la durée et l'audio de chaque vidéo ; son infobulle donne la durée de
chaque flux (vidéo, audio, conteneur). La timeline utilise le plus long ; l'image s'arrête avec le flux vidéo. Le défilement image par
image utilise la fréquence d'images que le fichier déclare : avec une fréquence variable, il est approximatif.

Tant qu'au moins une région existe, **Offset B**, **Move** et **Reset Offset** sont grisés : l'offset reste affiché et appliqué, mais ne
peut plus changer. Supprimez toutes les régions pour le modifier à nouveau ; le **Reset** général remet toujours les deux à zéro. À la fin
naturelle, chaque vidéo garde sa dernière image (une vidéo plus courte est noire, car elle n'existe plus) ; Play repart ensuite du début
de la plage.

## Reset {#reset}

**Reset** (en haut à droite) ramène ce Video Compare à ses valeurs par défaut après confirmation : mode d'affichage, Compare, Hear, offset,
régions, tête de lecture, vitesse, boucle, volumes, Volume Match, Waveform | Mini, libellés, Pause | Pass et le choix de Pass. Les entrées
et les vidéos du lecteur restent. Reset ne transmet jamais rien, ne termine jamais une Pause en attente et ne met jamais d'exécution en
file d'attente.

## Pause et Pass {#pause-and-pass}

La ligne Send se trouve au-dessus de **Pause** | **Pass** :

- **Pass** : la vidéo choisie à droite (**Send A** | **Send B**) est transmise aussitôt.
- **Pause** : l'exécution s'arrête à Video Compare, avec les deux vidéos dans le lecteur, et se termine : la file est libre et ComfyUI est
  inactif pendant la comparaison. **Send A** ou **Send B** à gauche exécute ensuite ce qui suit Video Compare avec cette vidéo, entière,
  telle que l'exécution l'avait. Pause envoie une seule notification, selon son réglage Notifications.

Les boutons du mode non utilisé restent visibles, grisés. Send fonctionne comme Continue sur les autres nœuds NexusTools : les nœuds
avant Video Compare ne s'exécutent pas de nouveau, et vous pouvez envoyer encore (l'autre vidéo, ou la même après avoir modifié la suite)
tant que les boutons restent allumés. Un Send ne change jamais le choix de Pass. Le mode d'affichage, l'offset, les régions et les autres
réglages du lecteur servent seulement à comparer : ils ne changent jamais la vidéo envoyée.

Send est refusé, avec la raison, quand quelque chose avant Video Compare a changé depuis l'exécution, quand un fichier source a changé,
ou quand les vidéos ne sont plus conservées (ComfyUI a redémarré, ou une exécution plus récente de ce nœud les a remplacées) : relancez
le workflow. ComfyUI conserve les vidéos de la dernière exécution en Pause de chaque Video Compare, et seulement quelques-unes au total ;
les vidéos construites à partir d'images occupent la mémoire jusque-là. Après un rechargement de la page, Send fonctionne de nouveau tant
que ComfyUI les conserve.

**API et exécutions sans interface** : une exécution en Pause s'arrête à Video Compare et se termine ; la suite ne s'exécute pas.
Utilisez Pass pour les exécutions sans surveillance. Pause dans un sous-graphe est refusé : utilisez Pass, ou placez Video Compare dans
le workflow racine.

**Après d'autres pauses NexusTools** : quand des nœuds en Pause en amont (Speaker Diarization, Mixer, Save Video…) retiennent l'exécution,
Video Compare ne s'exécute qu'une fois ceux-ci continués. D'ici là, ses boutons Send restent grisés et la ligne en dessous indique
*Waiting for \<nœud\> (Continue)* : appuyez sur Continue sur ce nœud (*Update output* sur un Voice Changer, que la ligne nomme alors) ; Send A / Send B s'allument quand Video Compare se met lui-même en
pause.

## Réglages {#settings}

Le panneau ⚙ : **Workflow** (Behavior, Pause ou Pass), **Display** (les libellés A / B affichés ou masqués, les couleurs A et B utilisées
pour les libellés, les waveforms et les boutons Send) et **Notifications** (Global, ou les réglages propres à ce node). **Save** les
applique à ce node ; **Save as default** en fait aussi les valeurs avec lesquelles démarre chaque nouveau Video Compare. **Reset** affiche
vos valeurs par défaut enregistrées, **Factory reset** celles d'origine ; rien n'est conservé tant que vous n'appuyez pas sur Save.

![Le panneau de réglages de Video Compare : Workflow, Display et Notifications](asset/help/nodes/nexustools_video_compare_02_settings.webp)

Le mode d'affichage, Compare, Hear, l'offset, FULL | TRIM | MERGE, les régions, la vitesse et les volumes sont enregistrés avec le
workflow. Après un rechargement de la page, la dernière comparaison revient, tant que ses fichiers temporaires existent encore (jusqu'au
redémarrage de ComfyUI).
