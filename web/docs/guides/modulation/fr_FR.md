# Modulation {#modulation}

Modulation met le son en mouvement en le faisant varier lentement et régulièrement, encore et encore : un chorus qui épaissit une voix, le balayage d'un flanger, la hauteur qui ondule d'un vibrato, le niveau qui pulse d'un trémolo, le bourdonnement robotique ou extraterrestre d'un modulateur en anneau, et la vitesse instable des vieilles bandes et des vinyles.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le champ de recherche) et cliquez sur **Modulation** : il s'ajoute à la fin de la **CHAIN**. De nombreux presets d'usine de l'onglet **Presets** le contiennent déjà (voir [Usages cinématographiques](#cinematic-uses) et le [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec ses commandes en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une voix plus épaisse, doublée ou rêveuse : **Chorus**.
- Un balayage lent qui souffle, une couleur « jet » ou androïde : **Flanger** avec un **Delay** court.
- Une voix qui vacille (sous l'eau, ivre, malade, extraterrestre) : **Vibrato**.
- Un niveau qui pulse, qui palpite (un signal défaillant, une pulsation façon hélicoptère) : **Tremolo**.
- Robots, Daleks, extraterrestres, voix métalliques : **Ring**.
- La vitesse instable d'une bande usée, d'un gramophone ou d'un disque vinyle : **Wow / Flutter**.
- Pour une transposition fixe, utilisez plutôt le [Pitch Shift](#doc/guides/pitch_shift). Pour des répétitions, l'[Echo](#doc/guides/echo). Pour élargir une piste stéréo, le [Stereo Width](#doc/guides/stereo_width).

## Réglages {#settings}

- **Profile** : **Default**, puis les profils qui portent le nom des presets du catalogue qui l'utilisent (tableau ci-dessous), puis vos propres presets enregistrés. Dès que vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs actuelles dans la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Type** (**Chorus** par défaut) : le genre de modulation. Les commandes que le Type choisi n'utilise pas sont grisées (leurs valeurs sont conservées).
  - **Chorus** : une à quatre copies du son, chacune jouée avec un léger retard qui varie lentement, mélangées au son d'origine : un son plus épais, plus large, comme plusieurs voix à la fois.
  - **Flanger** : une seule copie, retardée de quelques millisecondes d'une valeur qui varie, mélangée au son d'origine : un « whoosh » creux qui balaie.
  - **Vibrato** : seule la copie s'entend, avec un retard qui bouge : la hauteur ondule vers le haut et vers le bas.
  - **Tremolo** : le niveau baisse et remonte régulièrement.
  - **Ring** : un modulateur en anneau. Le son est multiplié par une tonalité fixe à **Freq**, ce qui déplace chaque fréquence de la voix de Freq vers le haut et vers le bas. La voix perd son harmonie naturelle : un son métallique, robotique.
  - **Wow / Flutter** : la vitesse d'une bande ou d'un disque usés. Une dérive lente (le pleurage, ou wow, 0,55 fois par seconde) plus une dérive rapide et plus faible (le scintillement, ou flutter, 6,5 fois par seconde, à 15 % de la profondeur) ; seule la copie s'entend.
- **Rate** (de 0,05 à 20 Hz, par pas de 0,01 Hz jusqu'à 1 Hz, puis de 0,1 Hz ; 0,8 Hz par défaut ; Chorus, Flanger, Vibrato et Tremolo) : la vitesse de la modulation, en cycles par seconde. **Plus lent** (de 0,1 à 1 Hz) : un mouvement doux, flottant. **Plus rapide** (de 5 à 10 Hz) : un tremblement nerveux.
- **Depth** (de 0 à 20 ms, par pas de 0,1 ms ; 3 ms par défaut ; Chorus, Flanger, Vibrato et Wow / Flutter) : l'amplitude du mouvement du retard de la copie. **Plus** : une hauteur qui ondule davantage et un balayage plus large. De 1 à 5 ms pour un chorus, de 0,3 à 2 ms pour un vibrato, de 0,15 à 1,2 ms pour la bande et le vinyle.
- **Depth** (de 0 à 100 % ; 50 % par défaut ; Tremolo) : de combien le niveau descend. **100 %** : jusqu'au silence à chaque cycle. **Moins** : une pulsation douce.
- **Delay** (de 0,1 à 50 ms, par pas de 0,1 ms ; 18 ms par défaut ; Chorus et Flanger) : le retard des copies, avant que **Depth** ne le fasse bouger. De 15 à 30 ms pour un chorus, de 0,5 à 5 ms pour un flanger (les 18 ms par défaut sont une valeur de chorus : baissez-la pour un flanger).
- **Voices** (de 1 à 4 ; 2 par défaut ; Chorus) : le nombre de copies. **Plus** : un ensemble plus épais. Leurs mouvements sont répartis régulièrement sur le cycle.
- **Freq** (de 1 à 2000 Hz ; 60 Hz par défaut ; Ring) : la tonalité du modulateur en anneau. **Basse** (de 30 à 60 Hz) : un robot qui bourdonne. **Plus haute** (de 200 à 500 Hz) : un son métallique, extraterrestre, des mots plus difficiles à suivre. En dessous de 10 Hz environ, le résultat ressemble plutôt à un trémolo rapide.
- **Mix** (de 0 à 100 % ; 40 % par défaut ; Chorus, Flanger et Ring) : la part du son modulé que l'on entend, mélangée au son d'origine. **0 %** : le son d'origine seul. **100 %** : le son modulé seul. Vibrato, Tremolo et Wow / Flutter s'appliquent toujours à 100 %.

| Profile | Type | Réglages |
|---|---|---|
| Default | Chorus | Rate 0,8 Hz, Depth 3 ms, Delay 18 ms, Voices 2, Mix 40 % |
| Gramophone | Wow / Flutter | Depth 1,2 ms |
| Underwater | Vibrato | Rate 0,3 Hz, Depth 1,5 ms |
| Ghost | Chorus | Rate 0,8 Hz, Depth 4 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Robot | Ring | Freq 50 Hz, Mix 80 % |
| Android | Flanger | Rate 0,25 Hz, Depth 1 ms, Delay 1,5 ms, Mix 40 % |
| Alien | Ring | Freq 380 Hz, Mix 25 % |
| Alien 2 | Vibrato | Rate 7 Hz, Depth 0,4 ms |
| Cyborg | Ring | Freq 55 Hz, Mix 35 % |
| Monster | Ring | Freq 35 Hz, Mix 30 % |
| Inner Voice | Chorus | Rate 0,8 Hz, Depth 2 ms, Delay 18 ms, Voices 2, Mix 15 % |
| Dream | Chorus | Rate 0,4 Hz, Depth 5 ms, Delay 18 ms, Voices 2, Mix 50 % |
| Memory | Wow / Flutter | Depth 0,8 ms |
| Hallucination | Vibrato | Rate 0,9 Hz, Depth 2 ms |
| Telepathy | Chorus | Rate 0,8 Hz, Depth 3 ms, Delay 18 ms, Voices 3, Mix 50 % |
| Double Voice | Chorus | Rate 0,3 Hz, Depth 1 ms, Delay 25 ms, Voices 1, Mix 50 % |
| Vintage Recording | Wow / Flutter | Depth 0,3 ms |
| Early Talkies | Wow / Flutter | Depth 0,5 ms |
| Analog Tape | Wow / Flutter | Depth 0,25 ms |
| Vinyl | Wow / Flutter | Depth 0,15 ms |

## Comment les réglages interagissent {#how-the-settings-work-together}

- Les commandes masquées par un Type gardent leurs valeurs : quand vous revenez au **Type** précédent, vous les retrouvez telles qu'elles étaient.
- Pour Chorus, Flanger, Vibrato et Wow / Flutter, l'ondulation de hauteur augmente à la fois avec **Depth** et avec **Rate** : un Rate rapide demande un petit Depth (**Alien 2** : 7 Hz, 0,4 ms), un Rate lent en supporte davantage (**Underwater** : 0,3 Hz, 1,5 ms).
- **Delay** donne son caractère au Chorus et au Flanger : vers 1 ms, un flanger qui balaie ; à partir de 15 ms environ, des voix séparées (un chorus, une voix doublée).
- **Wow / Flutter** n'a pas de Rate : ses deux vitesses sont fixes, et **Depth** seul règle l'usure apparente de la bande. **Ring** n'a pas de Rate non plus : **Freq** est sa seule vitesse.
- Sur une piste stéréo, Chorus et Flanger font avancer le canal droit d'un quart de cycle sur le gauche : une image stéréo plus large, en mouvement. Vibrato, Tremolo, Ring et Wow / Flutter sont identiques sur les deux canaux.
- Le mouvement suit la timeline : il est le même à chaque exécution, après un Continue et après un déplacement de la tête de lecture en direct.

## Usages cinématographiques {#cinematic-uses}

- Vieux enregistrements : **Gramophone** (**Device**), **Vintage Recording**, **Early Talkies**, **Analog Tape** et **Vinyl** (**Processing**) utilisent **Wow / Flutter**, de 1,2 ms (un gramophone usé) à 0,15 ms (un bon disque), avec du bruit et un [Device](#doc/guides/device) ou un [Tone](#doc/guides/tone). **Memory** (**Creative** : 0,8 ms) donne la même instabilité à une voix de souvenir.
- Robots et créatures : **Robot** (Ring 50 Hz, Mix 80 %, puis un court [Echo](#doc/guides/echo)), **Cyborg** (Ring 55 Hz), **Monster** (Ring 35 Hz, Mix 30 %, après un [Pitch Shift](#doc/guides/pitch_shift) vers le grave), **Alien** (un modulateur en anneau à 380 Hz et un vibrato rapide, après un pitch shift vers l'aigu), **Android** (un flanger lent, Delay 1,5 ms).
- Rêves et surnaturel : **Ghost** et **Dream** (un chorus lent, Mix 50 %), **Telepathy** (3 voix), **Hallucination** (un vibrato), **Inner Voice** (un chorus léger, Mix 15 %).
- **Double Voice** (**Creative**) : une voix de chorus en retard de 25 ms, qui bouge lentement, plus quelques cents de pitch shift : le même acteur deux fois.
- **Underwater** (**Space**) : un vibrato lent après une pièce sombre.

## Limites {#limitations}

- Le **Flanger** n'a pas de réinjection : un balayage doux, pas le « jet » puissant et résonant d'un flanger matériel.
- **Ring** avec **Mix** à 100 % ne garde rien de la voix d'origine, seulement sa copie décalée : mélangez-le (les profils d'usine utilisent de 25 à 80 %).
- Le mouvement suit toujours une onde lisse et régulière (une sinusoïde) : pas d'autre forme, pas de synchronisation sur un tempo, pas de mouvement aléatoire. Les voix du chorus ne diffèrent que par leur place dans le cycle.
- Vibrato et Wow / Flutter retardent légèrement le son (Vibrato d'au moins 0,5 ms, Wow / Flutter d'environ 2 ms ou plus) : inaudible seul, mais perceptible si vous mélangez la même voix non traitée sur une autre piste.
- Il n'y a pas d'**Extend** : les quelques millisecondes qui dépassent la fin de l'audio sont coupées, avec un fondu de 10 ms.
- Le direct et l'exécution sonnent de la même façon.
