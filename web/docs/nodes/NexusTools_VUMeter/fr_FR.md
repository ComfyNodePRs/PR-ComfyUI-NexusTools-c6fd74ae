# VU Meter - NexusTools {#vu-meter-nexustools}

Surveillez le niveau d'une piste du Mixer ou d'une section du Voice Changer, ou d'un master, sur un VU-mètre analogique classique :
une aiguille qui suit le volume du son pendant la lecture.

Reliez son entrée `source` à l'une des sorties **VU** d'un Mixer - NexusTools (`track_1_vu` … `track_10_vu` pour une piste, `master_vu` pour le master) ou d'un Voice Changer - NexusTools (`track_1_vu` pour New voice, `track_2_vu` pour Original voice, `master_vu`). La suite de cette page parle du « Mixer » ; un Voice Changer fonctionne de la même façon. Le VU-mètre sert **uniquement à l'affichage** : il ne reçoit pas d'audio, n'enregistre rien et ne modifie jamais le son. Comme il n'a pas de sortie, un Run ne l'exécute jamais.

## Ce qu'il affiche {#what-it-shows}

![Un VU Meter au repos, sans source VU reliée](asset/help/nodes/nexustools_vu-meter_01_main.webp)

- **Piste mono** : un cadran.
- **Piste stéréo, ou master** : deux cadrans, **L** et **R**. Le master d'un Mixer est toujours stéréo. Le master d'un Voice Changer
  affiche un seul cadran tant qu'il est en double mono (le même signal sur les deux canaux), et **L** et **R** dès qu'il est stéréo.

Sous les cadrans, une légende indique la tranche affichée (**Track 3**, **Master**). Quand rien n'est relié, elle indique
**No VU source connected** et les aiguilles restent en butée à gauche.

Le VU-mètre sait si une piste est mono ou stéréo dès que le Mixer connaît la source de cette piste. D'ici là (pas encore de source, ou
une source connue seulement à l'exécution), il affiche un seul cadran.

## Quand il bouge {#when-it-moves}

Les aiguilles bougent pendant que le Mixer **lit** cette tranche : la lecture du master, ou celle de la piste elle-même. Elles indiquent
exactement ce que montre l'indicateur de niveau de la tranche dans le Mixer, au même point : après le **Level**, les régions, l'EQ, les
FX et, pour une piste stéréo, le **Pan** de la tranche. Quand le Mixer s'arrête, les aiguilles retombent au repos.

Plusieurs VU-mètres peuvent afficher la même sortie VU à la fois. Ils bougent ensemble et ne ralentissent pas la lecture du Mixer.

Comme les indicateurs de niveau du Mixer, les aiguilles s'immobilisent quand l'onglet du navigateur est masqué.

## Échelle {#scale}

L'échelle va de **−20** à **+3 VU** ; la zone rouge va de **0 à +3**.

- **0 VU** correspond à une tonalité de référence continue à **−18 dBFS** (des décibels comptés sous la pleine échelle numérique, le
  niveau le plus fort qu'un fichier puisse contenir) : le calage de la radiodiffusion européenne (EBU R68). L'aiguille suit le niveau
  moyen de la tranche (RMS), pas ses crêtes brèves.
- Comme sur un VU-mètre mécanique, la déviation de l'aiguille est proportionnelle à l'amplitude du signal : les graduations se
  resserrent donc vers la gauche.
- Au-delà de +3 VU, l'aiguille s'arrête juste après la fin de l'échelle.

L'aiguille monte et descend à la même vitesse : après un changement brusque, elle parcourt 99 % du chemin en 300 ms. Seul le mouvement
de l'aiguille est lissé ; les niveaux sont ceux du Mixer.

## Taille {#size}

Redimensionnez le node librement. Sa hauteur suit sa largeur, pour que les cadrans gardent leurs proportions. Un cadran mono garde la
taille de l'un des deux cadrans stéréo, centré. Seule la taille du node est enregistrée ; après un rechargement, les aiguilles
repartent du repos.
