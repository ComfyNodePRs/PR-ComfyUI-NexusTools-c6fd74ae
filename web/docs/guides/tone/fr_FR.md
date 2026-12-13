# Tone {#tone}

Tone est un correcteur de timbre rapide, pensé pour les voix : il retire les grondements, ajoute du corps ou de l'air, débarrasse la voix de son côté « boîte » et la fait passer devant. Il possède ses propres filtres et ne touche jamais à l'[EQ](#doc/nodes/NexusTools_Mixer#eq-and-fx) de la tranche.

Dans le **FX Loader - NexusTools**, ouvrez l'onglet **FX** (ou tapez son nom dans le champ de recherche) et cliquez sur **Tone** : il s'ajoute à la fin de la **CHAIN**. De nombreux presets d'usine l'utilisent déjà (onglet **Presets**, [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) ; vous les entendez en direct pendant que vous les manipulez. Le **?** de sa ligne dans l'onglet **FX**, comme celui tout à droite de la rangée d'onglets FX de la tranche, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Nettoyer un dialogue avant un compresseur : un **Low Cut** (coupe-bas) contre les grondements et les bruits de manipulation du micro, un peu moins de **Mud** pour une voix plus claire.
- Une voix radio ou bande-annonce : plus de **Warmth** et de **Presence**, une pointe d'**Air**.
- Un personnage au son étouffé ou terne (un rêve, une voix intérieure, une perte d'audition) : **Air** et **Presence** baissés.
- Une correction précise, à la fréquence de votre choix : passez plutôt par l'EQ de la tranche ; les fréquences de Tone sont fixes.
- Un son de téléphone, de radio ou de haut-parleur : utilisez [Device](#doc/guides/device), qui coupe aussi les graves et les aigus et ajoute les résonances et la distorsion de l'appareil.

## Réglages {#settings}

- **Profile** : **Default**, puis les réglages de Tone dans les presets d'usine, sous le nom de chaque preset (Behind Glass, Through Mask, Ghost, Demon, Android, Monster, Inner Voice, Dream, Telepathy, Anonymous, Slow Motion, Hearing Loss, Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Analog Tape, Vinyl), puis vos propres presets. Dès que vous touchez une commande, « · Modified » s'ajoute au nom du profil. **Save Profile** / **Load Profile** : voir [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets). Le profil **Default** n'est pas neutre : **Low Cut** 80 Hz, **Warmth** +2 dB, **Mud** 0 dB, **Presence** +3 dB, **Air** +2 dB, **Output** 0 dB.
- **Low Cut** (Off, de 1 Hz à 1 kHz ; 80 Hz par défaut) : supprime progressivement le son sous cette fréquence (pente de 12 dB par octave : 12 dB de moins à la moitié de la fréquence). **Plus haut** : plus fin, moins de grondement et de « boom » ; au-delà de 300 Hz, une petite voix de téléphone. **Plus bas** / Off : tout le bas du spectre. De 60 à 120 Hz, c'est l'usage courant pour le dialogue.
- **Warmth** (de -12 à +12 dB ; +2 dB par défaut) : monte ou baisse tout ce qui se trouve sous 150 Hz environ (un filtre en plateau grave, « low shelf »). **Plus haut** : plus plein, plus profond, plus proche (la « voix radio »). **Plus bas** : plus léger, plus mince.
- **Mud** (de -12 à +12 dB ; 0 dB par défaut) : monte ou baisse une bande centrée sur 350 Hz (un filtre en cloche : effet maximal à cette fréquence, de moins en moins fort autour). **Plus bas** (valeur négative) : plus clair, moins « boîte » ou « carton ». **Plus haut** : plus épais, étouffé. De -2 à -3 dB, c'est un nettoyage de dialogue courant.
- **Presence** (de -12 à +12 dB ; +3 dB par défaut) : une cloche centrée sur 4 kHz, la zone où la parole est la plus intelligible. **Plus haut** : plus en avant et plus compréhensible, agressif si on pousse trop. **Plus bas** : plus en retrait, plus doux, plus terne.
- **Air** (de -12 à +12 dB ; +2 dB par défaut) : monte ou baisse tout ce qui se trouve au-dessus de 11 kHz environ (un plateau aigu, « high shelf »). **Plus haut** : plus brillant, plus soufflé, plus ouvert. **Plus bas** : plus sombre, étouffé, plus ancien.
- **Output** (de -24 à +24 dB ; 0 dB par défaut) : un gain après la correction de timbre. Les accentuations font monter le niveau : baissez **Output** d'à peu près la valeur ajoutée pour retrouver le niveau de départ.

## Comment les réglages interagissent {#how-the-settings-work-together}

- L'ordre est fixe : **Low Cut**, puis **Warmth**, **Mud**, **Presence**, **Air**, puis **Output**. Chaque bande agit sur ses propres fréquences : elles n'interagissent pratiquement pas.
- Avec **Low Cut** sur Off et tous les gains à 0 dB, le son est inchangé.
- Les accentuations attaquent aussi plus fort les effets suivants : un compresseur travaille davantage, un limiteur rattrape plus de crêtes.
- Dans les presets **Processing**, Tone vient en premier, avant un compresseur et un limiteur : le compresseur réagit alors à la voix déjà corrigée.

## Usages cinématographiques {#cinematic-uses}

- Dialogue propre : le profil **Clean Dialogue** (**Low Cut** 80 Hz, **Mud** -2 dB, **Presence** +1,5 dB), ou **Cinema Dialogue** pour un peu plus de poids et d'air.
- Bande-annonce ou animateur radio : **Movie Trailer** ou **Radio Announcer** (**Warmth** +4 à +6 dB, **Presence** +2,5 à +3 dB, **Air** +2 dB), suivis d'un compresseur.
- Voix intime : **ASMR** (**Low Cut** 40 Hz, **Warmth** +4 dB, **Air** +5 dB).
- Audition étouffée : **Hearing Loss** (**Presence** -6 dB, **Air** -12 dB), puis [Device](#doc/guides/device) et un sifflement d'oreille tiré de [Noise](#doc/guides/noise).
- Derrière une vitre : **Behind Glass** (**Low Cut** 250 Hz) après [Perspective](#doc/guides/perspective).

## Limites {#limitations}

- Les cinq fréquences et la pente du **Low Cut** sont fixes : impossible de déplacer une bande, ni de la rendre plus étroite ou plus large. L'EQ de la tranche, lui, le permet.
- Il traite tout le son de la même façon, fort ou faible : il ne peut pas adoucir les « s » sifflants seulement quand ils surviennent, ni retirer un bruit.
- Sur un audio à basse fréquence d'échantillonnage (sous 24 kHz environ), **Air** descend à 45 % de la fréquence d'échantillonnage, le plus haut qu'il puisse atteindre.
- Il n'ajoute ni retard ni queue : le son en direct et l'exécution donnent le même résultat.
