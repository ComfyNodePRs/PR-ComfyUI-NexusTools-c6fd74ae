# De-Plosive {#de-plosive}

De-Plosive atténue les **plosives** : ces coups d'air qu'un « p » ou un « b » envoie dans la capsule du micro, et qu'on entend comme un
« boum » sourd en attaque de mot. Il repère chaque plosive et ne traite que cet instant ; partout ailleurs, le son reste strictement
intact. Il est pensé pour la voix parlée et les dialogues.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le
champ de recherche) et cliquez sur **De-Plosive** : il s'ajoute à la fin de la **CHAIN**. Aucun preset d'usine du
[catalogue](#doc/guides/fx_catalogue) ne l'utilise. Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader
est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre
onglet, avec ses commandes en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme
le **?** tout à droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une voix enregistrée très près du micro, ou sans filtre anti-pop : les « boums » sur les « p », les « b » et les sons voisins.
- En amont d'un [Compressor](#doc/guides/compressor) ou d'une remontée de gain, qui rendraient les plosives encore plus fortes.
- Il ne traite que les plosives, pas un grondement ou un ronflement grave continu. Pour le bruit de fond entre les phrases, utilisez
  plutôt le [Gate / Expander](#doc/guides/gate_expander).

## Réglages {#settings}

![L'onglet De-Plosive de la zone FX d'une tranche du Mixer, profil Balanced](asset/help/nodes/nexustools_fx_de-plosive_01_main.webp)

- **Profile** : les profils d'usine **Mild**, **Balanced** (par défaut) et **Strong**, puis vos propres presets enregistrés. Choisir un
  profil règle les trois valeurs ci-dessous. Dès que vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**).
  **Save Profile** enregistre les valeurs actuelles dans la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel
  fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Sensitivity** (0 à 100 %, par pas de 1 % ; 50 % par défaut) : la facilité avec laquelle une plosive est détectée. **Plus haut** :
  les plosives plus légères sont détectées aussi, et quelques sons graves appuyés qui n'en sont pas peuvent être traités au passage.
  **Plus bas** : seules les plosives les plus franches sont traitées.
- **Strength** (0 à 100 %, par pas de 1 % ; 50 % par défaut) : de combien chaque plosive détectée est atténuée : 18 dB à 50 %, 36 dB à
  100 %. **Plus haut** : le « boum » disparaît plus complètement. **Plus bas** : il est seulement adouci. À 0 %, rien ne change.
- **Freq. Limit** (Frequency Limit, la fréquence limite ; 80 à 350 Hz, par pas de 5 Hz ; 250 Hz par défaut) : pendant une plosive, tout
  ce qui se trouve sous cette fréquence est atténué. **Plus haut** : le « boum » part davantage, mais l'attaque du mot perd aussi plus
  de rondeur dans le grave et peut sonner maigre. **Plus bas** : la voix garde son corps, mais le haut du « boum » subsiste.

| Profil | Sensitivity | Strength | Frequency Limit |
|---|---|---|---|
| Mild | 40 % | 35 % | 180 Hz |
| Balanced | 50 % | 50 % | 250 Hz |
| Strong | 65 % | 70 % | 350 Hz |

## Comment les réglages interagissent {#how-the-settings-work-together}

- **Sensitivity** décide **quels** instants sont traités ; **Strength** et **Freq. Limit** décident **de combien**. Chaque traitement
  est bref : l'atténuation est maintenue 15 ms, puis relâchée en 30 ms environ.
- Une plosive se repère à un saut brutal dans l'extrême grave (de 20 à 60 Hz environ, sous la voix elle-même). Un son grave qui dure
  plus de 120 ms n'est pas une plosive : il n'est pas touché.
- Partez de **Balanced**. Si une plosive résiste, montez d'abord **Strength**, puis **Freq. Limit**, puis **Sensitivity**.

## Usages cinématographiques {#cinematic-uses}

- Narration ou voix off enregistrée en proximité : **Balanced**, en tête de chaîne, avant l'égalisation et la compression.
- Une voix chuchotée ou intime, collée au micro : **Strong**.
- Un enregistrement aux plosives légères, où le corps de la voix compte : **Mild**.

## Limites {#limitations}

- Il anticipe de 10 ms (lookahead) : il lit le son un peu avant de le restituer, pour saisir le tout début de chaque plosive. Pendant
  la lecture du Mixer, la tranche qui le porte est donc en retard de 10 ms ; le Mixer retarde les autres pistes d'autant, et tout reste
  synchrone. Les sorties de l'exécution, elles, ne sont pas retardées du tout. Ce retard demeure quand De-Plosive est sur **OFF** :
  l'activer ou le désactiver ne décale donc jamais la piste.
- Les plosives les plus violentes, et celles captées tout près du micro, sont atténuées mais pas toujours éliminées, surtout quand leur
  attaque est très brutale.
- Pendant l'atténuation d'une plosive, le son situé juste autour de la fréquence limite peut se creuser brièvement.
- Une voix qui démarre à plein niveau juste après un silence numérique (une coupe franche, sans fondu) peut être prise pour une
  plosive. Un court fondu d'entrée l'évite.
- Les canaux d'une piste stéréo sont traités ensemble : une plosive sur un côté atténue les deux.
