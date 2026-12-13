# Noise {#noise}

Noise ajoute un son à part entière par-dessus l'entrée : la friture d'une radio, le souffle d'une bande, les craquements d'un vinyle, la ronflette du secteur, le bourdonnement parasite d'un téléphone, le hurlement d'un larsen, un sifflement aigu ou le grondement sourd d'un moteur. Il ne retire jamais de bruit.

Dans le **FX Loader - NexusTools**, ouvrez l'onglet **FX** (ou tapez son nom dans le champ de recherche) et cliquez sur **Noise** : il s'ajoute à la fin de la **CHAIN**. De nombreux presets d'usine l'utilisent déjà, souvent deux ou trois fois (onglet **Presets**, [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) ; vous les entendez en direct pendant que vous les manipulez. Le **?** de sa ligne dans l'onglet **FX**, comme celui tout à droite de la rangée d'onglets FX de la tranche, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Le fond sonore d'une transmission ou d'un support ancien : la friture d'une radio, le souffle d'une bande ou de la FM, les craquements d'un disque ou d'une vieille ligne téléphonique.
- Des problèmes électriques : la ronflette du secteur, le bourdonnement d'un téléphone mobile posé près d'un haut-parleur, le larsen d'une sono.
- Un son subjectif : un acouphène après une explosion, un sifflement aigu pour une perte d'audition.
- Un fond de véhicule ou d'habitacle : **Rumble**.
- Retirer le bruit d'un enregistrement : utilisez plutôt [Gate / Expander](#doc/guides/gate_expander). Des coupures ou un signal qui meurt : [Signal](#doc/guides/signal). Le souffle bref du squelch (le circuit qui rend un récepteur muet quand personne ne parle) et les bips de fin d'émission (roger beep) : [Radio Events](#doc/guides/radio_events).

## Réglages {#settings}

- **Profile** : **Default**, puis les réglages de Noise dans les presets d'usine, sous le nom de chaque preset, avec un numéro quand un preset l'utilise plusieurs fois (CB Radio, CB Radio 2, CB Radio 3, Static, Crackle, Interference, Electrical Hum, Feedback, Tinnitus, Vinyl, Vinyl 2 ... 39 en tout), puis vos propres presets. Dès que vous touchez une commande, « · Modified » s'ajoute au nom du profil. **Save Profile** / **Load Profile** : voir [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Type** (Static par défaut) : ce qui est ajouté. Les commandes que le type choisi n'utilise pas sont grisées (leurs valeurs sont conservées).
- **Static** : la friture d'une radio, un souffle large entre 300 Hz et la valeur de **Color**.
- **Hiss** : un souffle brillant entre 2,5 et 12 kHz (bande magnétique, FM, ligne ouverte).
- **Crackle** : des clics et des craquements aléatoires, au nombre de **Density** par seconde (un disque, une vieille ligne téléphonique).
- **Hum** : la ronflette du secteur, une fondamentale grave à **Freq** plus cinq harmoniques supérieurs (50 Hz en Europe, 60 Hz en Amérique du Nord ; 400 Hz dans les avions).
- **Interference** : le bourdonnement à 217 Hz qu'un ancien téléphone mobile (GSM) fait entendre dans un haut-parleur voisin, qui s'active et se coupe au hasard par tranches de 0,7 s.
- **Feedback** : un larsen à **Freq**, avec une légère ondulation, qui enfle tant que l'entrée est plus forte que **Threshold**.
- **Tone** : un son pur (une sinusoïde) à **Freq**, stable ou qui s'éteint (**Fade**) : un sifflement d'oreille, un signal de test, le sifflement de ligne d'un téléviseur.
- **Rumble** : un grondement sourd, qui enfle et retombe lentement, entre 20 et 90 Hz (un moteur, un habitacle, le vent dans un micro).
- **Level** (de -90 à 0 dBFS ; -40 dB par défaut) : le niveau du son ajouté, quel que soit celui de l'entrée. Les dBFS se comptent vers le bas à partir de 0, le niveau maximal que peut contenir l'audio numérique. **Level** est le niveau moyen du bruit (sa valeur RMS) ; pour **Crackle** et **Feedback**, c'est leur niveau de crête. **Plus haut** : plus de bruit. Un fond de bruit sous un dialogue se situe en général entre -60 et -40 dB ; les crêtes de craquements entre -26 et -14 dB.
- **Color** (de 500 Hz à 16 kHz ; 6 kHz par défaut ; **Static** seulement) : la fréquence la plus haute de **Static**. **Plus bas** : plus sombre, plus rond, comme en AM ou sur une radio bon marché. **Plus haut** : plus brillant, plus agressif.
- **Freq** (Frequency, la fréquence ; de 20 Hz à 20 kHz ; 50 Hz par défaut ; **Hum**, **Feedback** et **Tone**) : la fréquence du secteur pour **Hum**, ou la hauteur du larsen ou du son pur. Un larsen se situe en général entre 2 et 4 kHz ; un acouphène entre 4 et 8 kHz.
- **Density** (de 0,1 à 100 par seconde ; 10/s par défaut ; **Crackle** seulement) : le nombre de clics par seconde. **Plus bas** : des craquements épars. **Plus haut** : un crépitement dense, de la friture.
- **Follow** (de 0 à 100 % ; 0 % par défaut ; tous les types sauf **Feedback**) : dans quelle mesure le bruit ne se fait entendre que lorsque l'entrée dépasse **Threshold**. 0 % : en permanence, pauses comprises. 100 % : seulement sous le son, muet dans les pauses (comme un bruit qui arrive avec la transmission).
- **Threshold** (de -80 à 0 dB ; -45 dB par défaut ; affiché pour **Feedback**, ou quand **Follow** dépasse 0 %) : avec **Follow**, le niveau d'entrée à partir duquel on considère qu'il y a du son. Avec **Feedback**, le niveau d'entrée où le larsen démarre ; il atteint son plein **Level** environ 12 dB plus haut. **Plus bas** : le bruit se fait entendre, ou le larsen démarre, sur des mots plus faibles.
- **Fade** (Off, de 0,05 à 60 s ; Off par défaut ; **Tone** seulement) : le son pur s'éteint à partir du début de la timeline de la tranche ; au bout de **Fade** secondes, il a baissé d'environ 9 dB, et il continue de baisser. Off : stable.
- **Seed** (de 0 à 9999 ; 1 par défaut ; **Static**, **Hiss**, **Crackle**, **Interference** et **Rumble**) : le motif aléatoire joué (pour **Interference**, seulement ses activations et coupures). Le même **Seed** donne toujours exactement le même bruit ; un autre **Seed** donne un autre motif du même genre, tout aussi aléatoire. **Hum**, **Feedback** et **Tone** ne sont pas aléatoires et n'ont pas de **Seed**.

## Comment les réglages interagissent {#how-the-settings-work-together}

- Noise s'ajoute à l'entrée, il ne la traite pas : l'entrée passe inchangée, et le son ajouté a son propre niveau, fixe. Baissez le bruit avec **Level**, pas avec le fader de la tranche (qui baisserait aussi la voix).
- Sa place dans la chaîne compte. Après [Device](#doc/guides/device), le bruit garde toute sa bande passante, comme un bruit sur la ligne. Avant Device, il est filtré et distordu avec la voix, comme un bruit de la pièce capté par le micro (le preset **Aircraft Radio** place son **Rumble** avant le Device).
- Plusieurs effets Noise peuvent s'empiler (friture, craquements et ronflette). Deux effets du même type avec le même **Seed** jouent exactement le même bruit : donnez-leur des **Seed** différents.
- **Static**, **Hiss**, **Crackle** et **Rumble** diffèrent d'un canal à l'autre d'une piste stéréo (un bruit large) ; **Hum**, **Interference** et **Tone** sont identiques dans les deux canaux.

## Usages cinématographiques {#cinematic-uses}

- Radio CB : le preset **CB Radio** empile **Static** (-40 dB, **Color** 4 kHz), **Crackle** (-24 dB, 6/s) et un faible **Tone** à 1,65 kHz après un [Device](#doc/guides/device).
- Vieux disque : **Vinyl** (**Crackle** -22 dB) et **Vinyl 2** (**Hiss** -60 dB) ; **Gramophone** utilise des craquements plus denses (14/s, -16 dB).
- Un téléphone qui bourdonne en pleine réunion : le profil **Interference** (-36 dB).
- Un larsen de micro pendant un discours : **Feedback** (2,6 kHz, **Threshold** -35 dB, **Level** -24 dB) : le larsen part sur les mots les plus forts.
- Après une explosion : **Tinnitus** (**Tone** 6,8 kHz, -28 dB, **Fade** 4 s), avec la voix assourdie par [Tone](#doc/guides/tone).
- Dans une voiture ou un avion : **Rumble**, comme dans **Car Interior** (-48 dB) ou **Aircraft Cabin** (-40 dB).
- Vieille télévision : **Vintage TV** (**Hum** à 60 Hz) et **Vintage TV 2** (un **Tone** à 15,734 kHz, le sifflement de ligne d'un téléviseur NTSC).

## Limites {#limitations}

- Le bruit est synthétisé, pas enregistré : c'est une texture convaincante, pas une prise de son d'un véritable appareil.
- **Feedback** est un larsen de synthèse : il suit le niveau de l'entrée et ne dépasse jamais son **Level** ; il ne peut donc pas s'emballer comme un vrai larsen entre un micro et un haut-parleur.
- Les motifs et le **Fade** de **Tone** se comptent depuis le début de l'audio que traite la tranche (sa timeline), et non depuis le point de départ de la lecture : chaque exécution, chaque **Continue** et chaque saut à un autre endroit pendant la lecture en direct donnent le même bruit au même instant.
- Le bruit suit les régions de la tranche, jamais le niveau de l'audio : il joue sur toute chaque région (un silence à l'intérieur compris) et, sans région, sur toute la tranche, même silencieuse ; il s'arrête hors des régions et là où l'audio de la tranche se termine, pendant que les queues de réverbération continuent. Il n'ajoute ni queue propre ni retard.
