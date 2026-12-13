# Saturation / Distortion {#saturation-distortion}

Saturation / Distortion arrondit les crêtes de l'onde sonore. Cela ajoute de nouveaux harmoniques (des sons plus aigus liés au son
d'origine, la « couleur » du matériel analogique) : d'une légère chaleur et d'un peu de densité avec un **Drive** faible, jusqu'à un son
franchement distordu et agressif avec un **Drive** élevé.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le
champ de recherche) et cliquez sur **Saturation / Distortion** : il s'ajoute à la fin de la **CHAIN**. Plusieurs presets d'usine de
l'onglet **Presets** le contiennent déjà (voir [Usages cinématographiques](#cinematic-uses) et le [catalogue](#doc/guides/fx_catalogue)).
Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer)
ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec ses commandes en dessous. Chaque modification
s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à droite de la rangée d'onglets de la zone
FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une voix qui sonne maigre ou trop propre : un peu de **Drive** ajoute chaleur, densité et présence (une couleur analogique, façon
  « bande »).
- Une voix de monstre, de démon ou de robot : un **Drive** élevé donne du grain et de l'agressivité, souvent après un changement de
  hauteur (pitch shift).
- Une voix radio ou bande-annonce qui doit percer le mixage : quelques dB de **Drive**, dosés avec le **Mix**.
- Pour le son d'un appareil précis (radio, téléphone, mégaphone), utilisez plutôt l'effet [Device](#doc/guides/device). Pour rendre
  le son plus fort, [Gain](#doc/guides/gain).

## Réglages {#settings}

![L'onglet Saturation / Distortion de la zone FX d'une tranche du Mixer, profil Balanced](asset/help/nodes/nexustools_fx_saturation-distortion_01_main.webp)

- **Profile** : les profils d'usine **Light**, **Balanced** (par défaut) et **Heavy**, puis vos propres presets enregistrés. Dès que
  vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs actuelles dans
  la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Drive** (0 à 24 dB, par pas de 0,5 dB ; 6 dB par défaut) : à quel point le son est poussé dans la saturation. À **0 dB**, rien ne
  change. **Plus haut** : plus d'harmoniques, un son plus dense dont les passages faibles remontent, puis une distorsion nette. **Plus
  bas** : une chaleur discrète. De 2 à 6 dB, le son se colore ; à partir de 10 dB, il distord.
- **Mix** (0 à 100 %, par pas de 1 % ; 100 % par défaut) : la part de son saturé que l'on entend, mélangée au son d'origine. **0 %**
  donne le son d'origine. **Plus bas** : le son d'origine reste net et la saturation ajoute du corps en dessous (c'est la saturation
  parallèle).
- **Output** (-24 à +12 dB, par pas de 0,5 dB ; 0 dB par défaut) : un gain tout en bout de traitement, après le **Mix**. Le niveau n'est
  jamais corrigé à votre place, et le **Drive** fait remonter les passages faibles : d'environ +2 dB à 6 dB de **Drive**, presque de la
  valeur du **Drive** à 24 dB. Baissez **Output** d'à peu près autant, pour que le passage de l'effet sur **ON** / **OFF** compare la
  couleur et non le volume.

| Profil | Drive | Mix | Output |
|---|---|---|---|
| Light | 4 dB | 100 % | 0 dB |
| Balanced | 6 dB | 100 % | 0 dB |
| Heavy | 16 dB | 100 % | -3 dB |

## Comment les réglages interagissent {#how-the-settings-work-together}

- Un **Mix** faible avec un **Drive** élevé garde les mots intelligibles et ajoute du grain en dessous.
- Le signal d'entrée compte : plus il est fort, plus il sature. Un [Compressor](#doc/guides/compressor) en amont donne une couleur plus
  régulière.
- **Drive** à 0 dB ou **Mix** à 0 %, avec **Output** à 0 dB : le son ressort strictement identique.

## Usages cinématographiques {#cinematic-uses}

- **Creative** : **Demon** (8 dB) et **Monster** (12 dB) distordent après un changement de hauteur ; **Demon in Cathedral**
  (**Combination**) ajoute ensuite un grand espace.
- **Processing** : **Advertising** (3 dB), **Movie Trailer** (5 dB, **Mix** 60 %) et **Radio Announcer** (2 dB, **Mix** 50 %) donnent
  de la densité à une voix compressée ; **Analog Tape** (5 dB, **Mix** 80 %) ouvre sa chaîne avec lui, pour une couleur de bande
  magnétique.
- Un haut-parleur fatigué ou une voix déformée par la rage : **Heavy** (16 dB, **Output** -3 dB).

## Limites {#limitations}

- Avec **Output** à 0 dB, un échantillon à pleine échelle (0 dBFS, le niveau maximal que peut contenir l'audio numérique) reste à pleine
  échelle : la courbe arrondit les crêtes, elle ne les pousse pas plus haut.
- Une seule courbe douce, identique pour les moitiés haute et basse de l'onde : pas de réglage de timbre ni de choix du type de
  distorsion. Façonnez le résultat avec un [Tone](#doc/guides/tone) placé après lui.
- Les réglages les plus poussés, sur des sons brillants, ajoutent aussi des sonorités dures sans rapport avec le son d'origine (l'effet
  ne travaille pas à une fréquence interne plus élevée, qui les éviterait). Ils conviennent à une distorsion créative, pas à la
  saturation discrète du mastering.
- Il n'ajoute aucun retard ; l'exécution donne ce que vous avez entendu en direct.
