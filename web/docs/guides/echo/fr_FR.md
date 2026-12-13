# Echo {#echo}

Echo répète le son après un délai, chaque répétition plus douce et plus sombre que la précédente : l'écho court renvoyé par un mur, un canyon, la sono d'un stade, une voix de rêve. Avec des délais très courts, les répétitions se fondent en une résonance métallique, robotique.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le champ de recherche) et cliquez sur **Echo** : il s'ajoute à la fin de la **CHAIN**. Plusieurs presets d'usine de l'onglet **Presets** le contiennent déjà (voir [Usages cinématographiques](#cinematic-uses) et le [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec ses commandes en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Des répétitions bien distinctes d'une voix ou d'un son : un cri dans la montagne, une annonce dans un stade, une voix dans un rêve.
- Un slapback, c'est-à-dire un écho court (une seule répétition, de 80 à 150 ms), qui épaissit une voix ou suggère un mur dur tout proche.
- Une voix de robot ou de machine : un délai de 10 à 20 ms avec un **Feedback** élevé fait résonner la voix sur une note métallique fixe.
- Pour le son d'une pièce, utilisez plutôt le [Space](#doc/guides/space) (ses profils **Canyon Echo** et **Hall** produisent aussi des échos naturels à partir d'un modèle de pièce). Pour une montée avant le son, la [Reverse Reverb](#doc/guides/reverse_reverb). Pour un chorus ou un flanger, la [Modulation](#doc/guides/modulation).

## Réglages {#settings}

- **Profile** : **Default**, puis les profils qui portent le nom des presets du catalogue qui l'utilisent (tableau ci-dessous), puis vos propres presets enregistrés. Dès que vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs actuelles dans la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Time** (de 1 à 2000 ms : par pas de 0,5 ms jusqu'à 20 ms, de 1 ms jusqu'à 100 ms, de 5 ms jusqu'à 500 ms, puis de 10 ms ; 350 ms par défaut) : le délai entre le son et sa première répétition, puis entre deux répétitions. **Plus long** : un lieu plus vaste, plus lointain (de 300 à 600 ms : un canyon ou un stade). **Plus court** : un mur proche (de 80 à 150 ms : un slapback, une seule répétition rapide). En dessous de 30 ms environ, on n'entend plus les répétitions une à une : elles se fondent en une résonance métallique dont la hauteur vaut environ 1000 ÷ Time, en Hz (12 ms : environ 83 Hz).
- **Feedback** (de 0 à 95 % ; 35 % par défaut) : la part de chaque répétition réinjectée pour former la suivante. **0 %** : une seule répétition. **Plus haut** : davantage de répétitions, une queue plus longue (à 35 % et 350 ms, il faut environ 2,8 s pour que les répétitions baissent de 60 dB). L'écho ne s'emballe jamais : 95 % est le maximum.
- **Damping** (de 500 Hz à 20 kHz ; 4 kHz par défaut) : adoucit les aigus au-dessus de cette fréquence à chaque retour d'une répétition. La première répétition garde tout le son ; chacune des suivantes est adoucie une fois de plus, si bien que les répétitions s'assombrissent de plus en plus, comme dans un vrai lieu ou sur un écho à bande. **Plus bas** : des répétitions plus sombres, vite étouffées. **20 kHz** : toutes les répétitions aussi brillantes que la première.
- **Ping-Pong** (**Off** / **On** ; **Off** par défaut) : les répétitions rebondissent entre la gauche et la droite. **On** : les deux canaux sont mélangés dans la première répétition, à gauche ; la deuxième arrive à droite, et ainsi de suite, tandis que le son d'origine reste à sa place. Seulement sur les pistes stéréo : sur une piste mono, il est ignoré.
- **Wet** (de -60 à +12 dB, par pas de 0,5 dB ; -9 dB par défaut) : le niveau des répétitions. **Dry** (de -60 à +12 dB ; 0 dB par défaut) : le niveau du son d'origine. De -18 à -12 dB pour un écho discret derrière la parole, -8 dB pour un écho bien présent.
- **Extend** (Extend Duration ; **Off** / **On** ; **Off** par défaut) : ce que deviennent les répétitions qui sonnent encore quand l'audio se termine. **Off** : la timeline est conservée, et la queue coupée disparaît dans un fondu de 10 ms. **On** : les répétitions sont conservées (jusqu'à ce qu'elles passent sous -96 dBFS, pratiquement le silence) et l'audio s'allonge, sur une piste du Mixer ou le Master, là où la timeline peut s'allonger ; une exécution du Voice Changer conserve sa durée. En direct, la lecture continue tant que les répétitions résonnent.

| Profile | Time | Feedback | Damping | Ping-Pong | Wet | Dry |
|---|---|---|---|---|---|---|
| Default | 350 ms | 35 % | 4 kHz | Off | -9 dB | 0 dB |
| PA System | 180 ms | 20 % | 4 kHz | Off | -18 dB | 0 dB |
| Echo | 380 ms | 40 % | 3,5 kHz | Off | -8 dB | 0 dB |
| Robot | 12 ms | 55 % | 8 kHz | Off | -4 dB | -3 dB |
| Cyborg | 15 ms | 40 % | 4 kHz | Off | -10 dB | 0 dB |
| Dream | 450 ms | 30 % | 4 kHz | Off | -14 dB | 0 dB |
| Hallucination | 230 ms | 50 % | 4 kHz | On | -10 dB | 0 dB |
| Telepathy | 300 ms | 35 % | 4 kHz | On | -14 dB | 0 dB |
| Echo then Space | 380 ms | 50 % | 3,5 kHz | Off | -8 dB | 0 dB |

## Comment les réglages interagissent {#how-the-settings-work-together}

- **Time** fixe l'espacement, **Feedback** le nombre de répétitions, **Damping** la vitesse à laquelle elles perdent leurs aigus, **Wet** leur niveau à toutes. Un Time long avec un Feedback élevé donne une queue de plusieurs secondes.
- **Damping** n'agit qu'à partir de la deuxième répétition : avec **Feedback** à 0 %, il n'y a qu'une répétition, et Damping n'a aucun effet.
- Volume : les répétitions s'ajoutent au son d'origine. Un **Wet** élevé avec un **Feedback** élevé rend le résultat plus fort ; la plupart des presets d'usine se terminent par un [Gain](#doc/guides/gain) qui ramène le volume.
- Echo then Space (la Combination) : les répétitions reçoivent aussi la pièce. Si **Extend** est activé dans l'un ou l'autre effet, les queues de toute la chaîne sont conservées ; s'il est désactivé partout, la timeline est conservée.

## Usages cinématographiques {#cinematic-uses}

- Un écho simple : **Echo** (**Creative** : 380 ms, 40 %, 3,5 kHz). **Echo then Space** (**Combination**) ajoute une pièce après lui, avec davantage de réinjection (50 %).
- Une annonce dans un stade ou une gare : **PA System** (**Device**) place le haut-parleur d'un [Device](#doc/guides/device) dans un grand [Space](#doc/guides/space), avec un léger écho de 180 ms (Wet -18 dB).
- Robots et machines : **Robot** (un modulateur en anneau, puis un écho de 12 ms avec 55 % de réinjection pour un bourdonnement métallique, puis un [Device](#doc/guides/device)) ; **Cyborg** (un écho de 15 ms après un pitch shift et un modulateur en anneau). Le modulateur en anneau est un type de [Modulation](#doc/guides/modulation).
- Rêves et pensées : **Dream** (450 ms, Wet -14 dB, avant un grand hall), **Telepathy** et **Hallucination** (des répétitions en ping-pong qui tournent autour de la tête).
- Le slapback d'un mur proche : Time de 100 à 120 ms, Feedback de 0 à 10 %, Wet -12 dB.

## Limites {#limitations}

- **Time** se règle en millisecondes, sans synchronisation sur un tempo. Les répétitions sont des copies exactes (plus sombres à chaque fois) : pas de fluctuation de hauteur comme sur un écho à bande ; ajoutez une [Modulation](#doc/guides/modulation) pour l'obtenir.
- **Damping** est doux (6 dB/octave) : même à 500 Hz, les premières répétitions restent assez brillantes.
- En direct, toucher **Time** efface les répétitions qui sonnent déjà ; une exécution utilise un seul Time pour tout l'audio.
