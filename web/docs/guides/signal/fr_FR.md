# Signal {#signal}

Signal dégrade la transmission elle-même : la voix décroche, s'évanouit puis revient, perd des paquets, bégaie dans des glitchs numériques, disparaît pour de bon, ou surgit pendant qu'on cherche une station sur une radio.

Dans le **FX Loader - NexusTools**, ouvrez l'onglet **FX** (ou tapez son nom dans le champ de recherche) et cliquez sur **Signal** : il s'ajoute à la fin de la **CHAIN**. Les presets **Transmission** et plusieurs presets **Device** l'utilisent déjà (onglet **Presets**, [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) ; vous les entendez en direct pendant que vous les manipulez. Le **?** de sa ligne dans l'onglet **FX**, comme celui tout à droite de la rangée d'onglets FX de la tranche, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une radio ou un appel téléphonique qui capte mal : courtes coupures, évanouissements lents, paquets perdus.
- Une panne numérique : bégaiements et glitchs qui crachent, un appel vidéo qui se hache.
- Un ressort dramatique : le signal se perd à un instant précis, ou une voix émerge du bruit pendant qu'on cale une radio sur une station.
- Les graves et aigus coupés, la distorsion et la couleur lo-fi de l'appareil : utilisez [Device](#doc/guides/device). Friture, souffle ou ronflette : [Noise](#doc/guides/noise). Squelch et bips de fin d'émission (roger beep) à la fin d'une transmission : [Radio Events](#doc/guides/radio_events).

## Réglages {#settings}

- **Profile** : **Default**, puis les réglages de Signal dans les presets d'usine, sous le nom de chaque preset (CB Radio, Military Radio, Aircraft Radio, Mobile Phone, Speakerphone, AM Radio, Dropout, Signal Fading, Radio Tuning, Digital Glitch, Packet Loss, Codec Degradation, Bad Reception, Bad Reception 2, Signal Lost), puis vos propres presets. Dès que vous touchez une commande, « · Modified » s'ajoute au nom du profil. **Save Profile** / **Load Profile** : voir [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (Dropout par défaut) : ce qui arrive à la transmission. Les commandes que le type choisi n'utilise pas sont grisées (leurs valeurs sont conservées).
- **Dropout** (Rate, Length, Depth, Seed) : le son retombe pendant de brefs instants, au hasard : en moyenne **Rate** coupures par seconde, chacune d'une durée **Length**, avec une chute de **Depth**.
- **Fading** (Rate, Depth, Seed) : le niveau dérive lentement et en douceur, comme sur une station AM ou ondes courtes lointaine. **Rate** nouveaux niveaux par seconde, chacun tiré au hasard entre 0 dB et moins **Depth**.
- **Packet Loss** (Length, Loss, Seed) : le son haché et robotique d'un appel mobile ou par internet qui décroche. Ces appels envoient la voix en petits morceaux (des paquets), ici d'une durée **Length** ; certains se perdent. Un paquet perdu est remplacé par le précédent, à mi-niveau (6 dB plus bas) ; un second paquet perdu à la suite est muet.
- **Glitch** (Rate, Length, Seed) : en moyenne **Rate** fois par seconde, un passage d'une durée **Length** bégaie : son premier quart se répète quatre fois, avec un grain grossier qui crache.
- **Signal Lost** (At, Seed) : pendant les 0,8 s qui précèdent **At**, des fragments de son de 30 ms sautent de plus en plus souvent ; de **At** jusqu'à la fin, il n'y a plus rien du tout.
- **Radio Tuning** (At, Noise, Seed) : dès le début, la voix est mince (seulement de 700 Hz à 2,2 kHz), noyée sous la friture et un sifflement qui glisse vers le grave, au niveau **Noise** ; elle se dégage progressivement et devient parfaitement nette à **At**. La friture et le sifflement suivent les régions de la tranche, comme ceux de [Noise](#doc/guides/noise#limitations).
- **Rate** (de 0,05 à 10 par seconde ; 0,5/s par défaut ; **Dropout**, **Fading**, **Glitch**) : la fréquence des événements. **Plus haut** : des coupures ou des glitchs plus fréquents, un évanouissement plus rapide, plus nerveux. **Plus bas** : des événements rares, une dérive lente.
- **Length** (de 5 à 1000 ms ; 80 ms par défaut ; **Dropout**, **Packet Loss**, **Glitch**) : la durée d'une coupure, d'un paquet ou d'un glitch. 20 ms correspond à un paquet vocal typique ; de 50 à 200 ms, les trous ou les bégaiements s'entendent nettement.
- **Depth** (de 0 à 90 dB ; 60 dB par défaut ; **Dropout**, **Fading**) : de combien le niveau chute. À partir de 60 dB : le son disparaît. De 3 à 6 dB : une légère ondulation ; de 12 à 20 dB : un signal franchement instable.
- **Loss** (de 0 à 50 % ; 5 % par défaut ; **Packet Loss** seulement) : la part des paquets perdus. Après un paquet perdu, le suivant l'est souvent aussi : au total, la perte est donc un peu plus élevée (environ 7 % pour 5 %, 14 % pour 10 %). De 1 à 3 % : un raté de temps en temps ; à partir de 10 % : un appel qui se hache.
- **At** (de 0 à 600 s ; 3,5 s par défaut ; **Signal Lost**, **Radio Tuning**) : le moment où le signal disparaît, ou celui où la radio est calée, en secondes depuis le début de la timeline de la tranche.
- **Noise** (de -60 à 0 dB ; -20 dB par défaut ; **Radio Tuning** seulement) : le niveau du sifflement et de la friture. **Plus bas** : la voix perce plus tôt et plus nettement.
- **Seed** (de 0 à 9999 ; 1 par défaut ; tous les types) : le motif aléatoire joué : où tombent les coupures, quels paquets se perdent, la courbe d'évanouissement, la friture. Le même **Seed** donne toujours exactement le même motif ; un autre **Seed** en donne un autre, tout aussi aléatoire.

## Comment les réglages interagissent {#how-the-settings-work-together}

- **Rate** et **Length** déterminent ensemble la part du son touchée : **Dropout** et **Glitch** touchent environ **Rate** × **Length** du temps (0,5/s × 80 ms = 4 % du temps). Quand **Rate** × **Length** atteint 1, tout le son est touché.
- **Dropout** et **Signal Lost** font un fondu de 3 ms à leurs bords, pour ne pas produire de clic. **Packet Loss** et **Glitch** basculent instantanément : leurs bords peuvent cliquer, comme de vraies erreurs numériques.
- **Packet Loss** répète ce qui vient juste avant : sur une voyelle tenue, le résultat reste lisse ; sur de la parole, il sonne robotique.
- Placez Signal après [Device](#doc/guides/device) pour que les trous coupent le son de l'appareil, et avant [Noise](#doc/guides/noise) si la friture doit continuer dans les trous (le preset **Bad Reception** : Device, deux Signal, puis Noise).
- Plusieurs effets Signal peuvent s'empiler (**Fading** et **Dropout**). Deux effets du même type avec le même **Seed** frappent aux mêmes instants : donnez-leur des **Seed** différents.

## Usages cinématographiques {#cinematic-uses}

- Une radio lointaine : le profil **Signal Fading** (**Fading**, 0,35/s, 18 dB), ou **AM Radio** (0,25/s, 3 dB) pour une légère dérive.
- Un talkie-walkie en limite de portée : **Bad Reception** (**Fading** 12 dB) avec **Bad Reception 2** (**Dropout**, 60 ms, 40 dB).
- Un appel vidéo ou mobile qui se hache : **Packet Loss** (20 ms, 12 %) ; **Mobile Phone** (3 %) pour des ratés occasionnels.
- Une transmission corrompue : **Digital Glitch** (1,5/s, 140 ms).
- Le signal meurt à un moment clé : **Signal Lost** (**At** 3,2 s), avec une friture de [Noise](#doc/guides/noise) qui continue après.
- Une voix trouvée en tournant le bouton de la radio : **Radio Tuning** (**At** 1,8 s).

## Limites {#limitations}

- Il imite ce qu'on entend quand une transmission flanche ; il ne simule ni un vrai réseau, ni un vrai codec téléphonique.
- Les motifs se comptent depuis le début de l'audio que traite la tranche (sa timeline), et non depuis le point de départ de la lecture : chaque exécution, chaque **Continue** et chaque saut à un autre endroit pendant la lecture en direct donnent le même résultat au même instant.
- Il n'ajoute ni retard ni queue : le son en direct et l'exécution donnent le même résultat.
