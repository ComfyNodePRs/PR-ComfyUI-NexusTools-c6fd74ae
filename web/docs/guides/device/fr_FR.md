# Device {#device}

Device fait sortir un son d'un haut-parleur ou d'un appareil : un talkie-walkie, un téléphone, un mégaphone, une télévision, un ordinateur portable, un gramophone. Il ne garde que la partie du son que l'appareil sait restituer (ni grave profond, ni extrême aigu), ajoute la résonance de son boîtier, sa compression et sa distorsion, et, si vous le souhaitez, une dégradation numérique. Les monteurs son de cinéma appellent cela « futzer » un son.

Dans le **FX Loader - NexusTools**, ouvrez l'onglet **FX** (ou tapez son nom dans le champ de recherche) et cliquez sur **Device** : il s'ajoute à la fin de la **CHAIN**. C'est la base des presets **Device** et de bien d'autres (onglet **Presets**, [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) ; vous les entendez en direct pendant que vous les manipulez. Le **?** de sa ligne dans l'onglet **FX**, comme celui tout à droite de la rangée d'onglets FX de la tranche, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une voix entendue à travers un téléphone, une radio, un interphone, une sono ou une télévision présents dans la scène.
- Une texture lo-fi ou numérique : fréquence d'échantillonnage ou résolution réduite, codage téléphonique, écrêtage dur.
- Un personnage créatif (robot, androïde, souvenir) : les presets **Creative** l'utilisent avec légèreté.
- Parasites, ronflement ou craquements sur la ligne : ajoutez [Noise](#doc/guides/noise). Coupures, évanouissement du signal ou paquets perdus : ajoutez [Signal](#doc/guides/signal). Clics de pression du bouton d'émission (push-to-talk) et bips de fin d'émission (roger beep) : [Radio Events](#doc/guides/radio_events).
- Une voix derrière un mur ou une porte : utilisez [Perspective](#doc/guides/perspective). Une simple correction de timbre : [Tone](#doc/guides/tone). Une saturation chaude, sans plus : [Saturation / Distortion](#doc/guides/saturation).

## Réglages {#settings}

Dans la zone FX du Mixer et du Voice Changer, **Simple** affiche les réglages essentiels (**Low Cut**, **High Cut**, **Res. Freq**, **Res. Gain**, **Squash**, **Drive**, **Output**) et **Advanced** les affiche tous. Un réglage masqué garde sa valeur et reste appliqué (voir [Commandes des FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile** : **Default**, puis les réglages de Device dans les presets d'usine, sous le nom de chaque preset (Walkie-Talkie, CB Radio, Police Radio, Military Radio, Vintage Telephone, Mobile Phone, Megaphone, AM Radio, FM Radio, Laptop, Gramophone, Codec Degradation, Clipping, Underwater, Robot, Cyborg ... 35 en tout), puis vos propres presets. Dès que vous touchez une commande, « · Modified » s'ajoute au nom du profil. **Save Profile** / **Load Profile** : voir [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Mono** (Off / On ; Off par défaut) : les deux canaux sont mélangés en un seul, comme sortant d'un unique haut-parleur. Une piste stéréo reste stéréo, avec le même son dans les deux canaux ; un son panoramiqué d'un seul côté ressort 6 dB plus bas.
- **Low Cut** (Off, de 1 Hz à 2 kHz ; 300 Hz par défaut) : la fréquence la plus basse de l'appareil ; le son en dessous est supprimé. **Plus haut** : un appareil plus petit, au son plus mince (un petit haut-parleur commence vers 300 à 600 Hz). **Plus bas** : un boîtier plus grand.
- **High Cut** (Off, de 1 Hz à 20 kHz ; 3,4 kHz par défaut) : la fréquence la plus haute de l'appareil ; le son au-dessus est supprimé. **Plus bas** : plus terne, plus étouffé (un téléphone s'arrête vers 3 à 3,4 kHz, la radio AM à 4,5 kHz). **Plus haut** : plus clair, plus moderne.
- **Slope** (12 dB/oct ou 24 dB/oct ; 24 dB/oct par défaut ; actif seulement quand **Low Cut** ou **High Cut** est actif) : la raideur avec laquelle le son s'éteint au-delà des coupures (en dB par octave). 24 dB/oct est plus raide et ressemble davantage à un vrai petit haut-parleur ; 12 dB/oct est plus doux.
- **Res. Freq** (Resonance frequency, la fréquence de résonance ; Off, de 1 Hz à 8 kHz ; 1,5 kHz par défaut) et **Res. Gain** (Resonance gain, le gain de résonance ; de -12 à +18 dB ; +3 dB par défaut ; actif quand **Res. Freq** est actif) : la fréquence à laquelle le haut-parleur ou le boîtier résonne, et avec quelle force. **Plus de gain** : un son plus nasillard, qui « klaxonne » ou sonne « boîte ». Vers 1 kHz : un son nasillard de « carton » ; de 2 à 3 kHz : une radio dure et perçante.
- **Res. 2 Freq** / **Res. 2 Gain** (Off, de 1 Hz à 8 kHz ; de -12 à +18 dB ; Off / 0 dB par défaut ; le gain est actif quand **Res. 2 Freq** est actif) : une seconde résonance, pour un boîtier plus complexe.
- **Res. Q** (de 0,3 à 10 ; 2 par défaut ; actif quand une résonance est active) : l'étroitesse des résonances, un seul réglage pour les deux. **Plus haut** : un pic étroit qui sonne. **Plus bas** : une coloration large.
- **Squash** (de 0 à 100 % ; 40 % par défaut) : la compression propre à l'appareil (le contrôle automatique de gain d'une radio, le traitement d'un téléphone). **Plus haut** : mots forts et mots faibles ressortent à des niveaux plus proches ; le son devient plus dense et un peu moins fort. 0 % : aucune compression.
- **Drive** (de 0 à 24 dB ; 4 dB par défaut) : la distorsion de l'amplificateur ou du haut-parleur. **Plus haut** : plus de grain, un son plus cassé, et plus fort. 0 dB : aucune distorsion.
- **Clip** (Off, de -40 à -0,5 dB ; Off par défaut) : toute crête au-dessus de ce niveau est aplatie (écrêtage dur). **Plus bas** : plus dur, plus bourdonnant, saturé, avec des crêtes moins fortes. -6 dB donne un mégaphone poussé à bout, -18 dB une ligne très saturée.
- **Rate** (Off, de 2 à 48 kHz ; Off par défaut) : la fréquence d'échantillonnage d'un appareil numérique, c'est-à-dire combien de fois par seconde il mesure le son. **Plus bas** : moins d'aigus, et un grain métallique et granuleux fait de sons absents de l'original (le repliement, ou aliasing : le son « numérique » classique). 16 kHz : un appel téléphonique moderne ; 8 kHz : une vieille radio numérique ou une ligne téléphonique.
- **Bits** (Off, de 1 à 16 bits ; Off par défaut) : la résolution, c'est-à-dire la finesse avec laquelle chaque mesure du niveau est enregistrée (16 bits, c'est la qualité CD). **Plus bas** : plus de grain et de bruit, surtout sur les passages faibles ; à 8 bits et en dessous, le son est franchement écrasé.
- **µ-law** (Off / On ; Off par défaut) : le codage 8 bits des lignes téléphoniques numériques (µ-law, norme G.711). Il ajoute un grain léger qui suit la voix ; les passages faibles gardent plus de détail qu'avec **Bits** à 8.
- **Output** (de -24 à +24 dB ; 0 dB par défaut) : un gain après l'appareil, pour ajuster le niveau.

## Comment les réglages interagissent {#how-the-settings-work-together}

- L'ordre est fixe : **Mono**, **Low Cut** / **High Cut**, les deux résonances, **Squash**, **Drive**, **Clip**, **Rate**, **µ-law**, **Bits**, puis **Output**.
- Les coupures viennent avant la distorsion : **Drive** et **Clip** façonnent un son déjà aminci, comme dans un vrai petit haut-parleur.
- **Squash** vient avant **Drive** : il régularise le niveau, si bien que la distorsion reste à peu près la même sur les mots forts et faibles.
- **Squash** ne remonte pas le niveau, et **Drive** le modifie : corrigez avec **Output**, ou avec un [Gain](#doc/guides/gain) placé après, comme le font les presets d'usine (leur dernier effet est un Gain).
- **Rate** supprime aussi tout ce qui dépasse environ 45 % de la fréquence réduite ; quand **Rate** est réglé, **High Cut** ne compte que s'il est plus bas.
- Avec **Mono** sur Off, les deux coupures et les deux résonances sur Off, **Squash**, **Drive**, **Clip**, **Rate** et **Bits** sur Off ou à 0, et **µ-law** sur Off, le son est inchangé.

## Usages cinématographiques {#cinematic-uses}

- Talkie-walkie : le profil **Walkie-Talkie** (Mono, 500 Hz à 3 kHz, résonances à 2,3 et 1 kHz, **Squash** 60 %, **Drive** 10 dB), avec [Radio Events](#doc/guides/radio_events) pour les clics et le squelch (le souffle bref qui précède ou suit une émission radio).
- Appel sur ligne fixe : **Vintage Telephone** (400 Hz à 3 kHz, deux résonances, **Drive** 10 dB), ou **Codec Degradation** (200 Hz à 3,6 kHz, **Rate** 8 kHz, µ-law) pour une ligne numérique.
- Téléphone mobile : **Mobile Phone** (100 Hz à 7 kHz, **Rate** 16 kHz), avec le **Packet Loss** de [Signal](#doc/guides/signal).
- Mégaphone : **Megaphone** (600 Hz à 4,5 kHz, fortes résonances, **Drive** 16 dB, **Clip** -6 dB), suivi d'un grand [Space](#doc/guides/space).
- Vieille radio : **AM Radio** (120 Hz à 4,5 kHz, **Squash** 70 %), avec le **Static** de [Noise](#doc/guides/noise) et un léger **Fading** de Signal.
- Robot numérique : **Android** (**Rate** 16 kHz, **Bits** 10) ou **Cyborg** (**Bits** 8, **Drive** 4 dB).

## Limites {#limitations}

- Il imite le son des appareils ; il ne reproduit ni un vrai codec téléphonique (le codage qu'utilise une ligne numérique), ni l'enregistrement d'un vrai haut-parleur.
- Le grain de **Rate** est voulu : rien ne filtre les aigus avant la réduction de fréquence, comme le ferait un convertisseur propre.
- Il n'ajoute ni retard ni queue : le son en direct et l'exécution donnent le même résultat.
