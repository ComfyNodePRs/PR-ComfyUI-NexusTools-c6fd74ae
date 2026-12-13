# Pitch Shift {#pitch-shift}

Pitch Shift rend une voix ou un son plus aigu ou plus grave sans changer sa durée, seul ou mélangé au son d'origine : démons et monstres (vers le grave), extraterrestres et petites créatures (vers l'aigu), une voix doublée (quelques cents), une voix déguisée.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le champ de recherche) et cliquez sur **Pitch Shift** : il s'ajoute à la fin de la **CHAIN**. Plusieurs presets d'usine de l'onglet **Presets** le contiennent déjà (voir [Usages cinématographiques](#cinematic-uses) et le [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec ses commandes en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une voix plus grave, plus imposante, plus menaçante (un démon, un monstre, un géant) : de quelques demi-tons à une octave vers le grave.
- Une voix plus aiguë, plus petite (un extraterrestre, une créature, un personnage de dessin animé) : quelques demi-tons vers l'aigu.
- Deux voix à la fois : le son d'origine mélangé à une copie transposée (une octave plus bas pour un démon ; quelques cents pour une voix doublée, légèrement irréelle).
- Une transposition placée dans une chaîne avant ou après d'autres effets (par exemple avant un modulateur en anneau), ce que le réglage **Pitch** de la tranche ne permet pas.
- Pour un changement de vitesse, c'est-à-dire une parole plus lente ou plus rapide (sa durée change, sa hauteur est conservée), utilisez plutôt le réglage **Speed** de la tranche ([Speed and Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)). Pour une voix qui vacille, le **Vibrato** de la [Modulation](#doc/guides/modulation). Pour transformer une voix en celle d'une autre personne, le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Réglages {#settings}

- **Profile** : **Default**, puis les profils qui portent le nom des presets du catalogue qui l'utilisent (tableau ci-dessous), puis vos propres presets enregistrés. Dès que vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs actuelles dans la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Semitones** (de -12 à +12 st, par pas de 1 ; -3 st par défaut) : la transposition en demi-tons (st), les degrés d'une gamme ; ±12 correspond à une octave. **Vers le bas** : plus grave, plus imposant, plus sombre. **Vers le haut** : plus aigu, plus petit, plus fin. La durée est conservée.
- **Cents** (de -100 à +100 ct, par pas de 1 ; 0 ct par défaut) : une transposition fine, en centièmes de demi-ton, qui s'ajoute à **Semitones**. De 10 à 30 cents avec un mélange : une voix doublée, légèrement désaccordée.
- **Mix** (de 0 à 100 % ; 100 % par défaut ; actif quand **Semitones** ou **Cents** n'est pas à 0) : la part de la voix transposée que l'on entend, mélangée au son d'origine. **100 %** : la voix transposée seule. **Environ 50 %** : deux voix à la fois, l'originale et la transposée. **0 %** : le son d'origine seul.

| Profile | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## Comment les réglages interagissent {#how-the-settings-work-together}

- La transposition vaut **Semitones** + **Cents** / 100. Quand le total est nul (par exemple -1 st et +100 ct), l'effet laisse passer le son intact et **Mix** n'a aucun effet.
- Les formants (les résonances de la gorge et de la bouche qui donnent son caractère à une voix) se déplacent avec la hauteur : vers le grave, la voix paraît aussi plus imposante, comme celle d'une personne plus grande ; vers l'aigu, plus petite, comme celle d'un enfant ou d'un personnage de dessin animé. Ce n'est pas la même personne qui parlerait plus haut ou plus bas, et cela ne peut pas être corrigé.
- Deux Pitch Shift à la suite : le second transpose tout ce que donne le premier, son d'origine compris. Le preset **Demon** (-12 st à 45 %, puis -5 st à 50 %) superpose au son d'origine des voix 5, 12 et 17 demi-tons plus bas.
- Avec un mélange (**Mix** sous 100 %), la voix transposée et le son d'origine restent calés l'un sur l'autre, en direct comme lors d'une exécution.

## Usages cinématographiques {#cinematic-uses}

- **Demon** (**Creative**) : deux Pitch Shift (-12 st à 45 %, puis -5 st à 50 %), une [Saturation](#doc/guides/saturation), un [Tone](#doc/guides/tone) et un grand [Space](#doc/guides/space). **Demon in Cathedral** (**Combination**) le place dans une cathédrale.
- **Monster** (-7 st, 85 %) avant un modulateur en anneau grave ([Modulation](#doc/guides/modulation)) ; **Cyborg** (-3 st, 50 %) avant un modulateur en anneau, un [Device](#doc/guides/device) et un court [Echo](#doc/guides/echo).
- **Alien** (+5 st, 50 %) avant un modulateur en anneau et un vibrato rapide.
- **Double Voice** (+18 ct, 50 %) avant un chorus à une voix ; **Hallucination** (+30 ct, 40 %) dans une chaîne onirique.
- **Slow Motion** (-5 st, 100 %) : une voix plus grave, comme dans un plan au ralenti, puis un [Tone](#doc/guides/tone) et un grand [Space](#doc/guides/space) ; la durée ne change pas.
- **Anonymous** (-4 st, 100 %) suivi d'un [Device](#doc/guides/device) et d'un [Tone](#doc/guides/tone) : un déguisement vocal créatif, pas une anonymisation garantie (la voix peut encore être reconnue).

## Limites {#limitations}

- La hauteur est modifiée en découpant le son en courts fragments qui se chevauchent, puis en les jouant plus vite ou plus lentement (la méthode du Voice Changer). Les fortes transpositions, surtout vers l'aigu, peuvent sonner granuleuses, phasées ou légèrement « doublées » sur les consonnes et les attaques ; la musique, le bruit et plusieurs voix à la fois en souffrent davantage qu'une voix seule.
- En direct, il utilise le moteur de transposition en direct du Voice Changer, qui retarde le son d'environ 30 à 60 ms (davantage pour les transpositions vers le grave) ; le Mixer garde ses pistes synchronisées. Une exécution donne un résultat proche de ce que vous avez entendu en direct, mais pas identique à l'échantillon près.
- Il n'y a ni **Extend** ni queue : la durée ne change jamais.
