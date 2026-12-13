# Gate / Expander {#gate-expander}

Le Gate / Expander baisse les passages faibles : bruit de fond, respirations, son de la pièce entre les phrases. Quand le son passe sous
le seuil (**Threshold**), il est abaissé encore davantage ; dès qu'il repasse au-dessus, il passe tel quel. Avec un **Ratio** faible,
c'est un expandeur doux, qui se contente de baisser les pauses ; avec un **Ratio** et un **Range** élevés, il devient un gate (une porte
de bruit), qui rend les pauses muettes.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le
champ de recherche) et cliquez sur **Gate / Expander** : il s'ajoute à la fin de la **CHAIN**. Aucun preset d'usine du
[catalogue](#doc/guides/fx_catalogue) ne l'utilise. Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader
est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre
onglet, avec ses commandes en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme
le **?** tout à droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une voix enregistrée avec du souffle, un ronflement ou un bruit de pièce : les pauses entre les phrases deviennent plus discrètes,
  voire muettes.
- Des respirations et petits bruits entre les répliques, à baisser sans les faire disparaître (un expandeur avec un petit **Range**).
- En amont d'un [Compressor](#doc/guides/compressor) qui, sinon, ferait remonter le bruit de fond dans les pauses.
- Il ne retire pas le bruit sous la voix elle-même : il n'agit que lorsque le son est sous le seuil, donc le bruit pendant les mots
  reste. Pour les plosives, utilisez plutôt le [De-Plosive](#doc/guides/de_plosive).

## Réglages {#settings}

![L'onglet Gate / Expander de la zone FX d'une tranche du Mixer, profil Voice Gate](asset/help/nodes/nexustools_fx_gate-expander_01_main.webp)

- **Profile** : les profils d'usine **Expander**, **Voice Gate** (par défaut) et **Hard Gate**, puis vos propres presets enregistrés.
  Dès que vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs
  actuelles dans la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier
  ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, le seuil ; -80 à 0 dB, par pas de 0,5 dB ; -40 dB par défaut) : sous ce niveau, le son est réduit. Placez-le
  juste au-dessus du bruit des pauses et sous les mots les plus faibles. **Plus haut** : davantage est coupé, y compris les fins de mots
  prononcées doucement. **Plus bas** : seul le bruit le plus faible est touché.
- **Ratio** (1:1 à 20:1, par pas de 0,1 jusqu'à 5:1, puis de 0,5 ; 6:1 par défaut) : la force avec laquelle le son sous le seuil est
  abaissé. À 2:1, un son 1 dB sous le seuil ressort 2 dB en dessous ; à 20:1, il est pratiquement coupé. **Plus haut** : un gate franc.
  **Plus bas** : un expandeur doux et naturel. À 1:1, rien ne change.
- **Range** (0 à 80 dB, par pas de 0,5 dB ; 40 dB par défaut) : la réduction maximale. **Plus petit** : une partie du fond reste, plus
  naturel. **Plus grand** : les pauses deviennent muettes. À 0 dB, rien ne change.
- **Attack** (l'attaque ; 0,1 à 100 ms ; 5 ms par défaut) : la vitesse d'ouverture quand le son repasse au-dessus du seuil. **Plus
  court** : l'attaque de chaque mot est préservée, mais un gate franc peut produire un clic. **Plus long** : plus doux, mais le premier
  instant de chaque mot arrive en fondu.
- **Hold** (le maintien ; 0 à 500 ms, par pas de 1 ms jusqu'à 100, puis de 5 ; 50 ms par défaut) : combien de temps il reste ouvert
  après que le son est repassé sous le seuil. **Plus long** : il enjambe les courts silences et préserve les fins de mots. **Plus
  court** : il se referme plus tôt et, sur une voix qui oscille autour du seuil, il peut s'ouvrir et se fermer en rafale (on parle de
  « chattering » : le gate bégaie).
- **Release** (le relâchement ; 10 à 2000 ms ; 150 ms par défaut) : une fois le maintien écoulé, la vitesse à laquelle il se referme.
  **Plus court** : plus serré, mais les fins de mots et la queue de la réverbération de la pièce sont coupées. **Plus long** : un fondu
  naturel vers la pause.

| Profil | Threshold | Ratio | Range | Attack | Hold | Release |
|---|---|---|---|---|---|---|
| Expander | -45 dB | 2:1 | 18 dB | 8 ms | 40 ms | 200 ms |
| Voice Gate | -40 dB | 6:1 | 40 dB | 5 ms | 50 ms | 150 ms |
| Hard Gate | -35 dB | 20:1 | 80 dB | 2 ms | 40 ms | 100 ms |

## Comment les réglages interagissent {#how-the-settings-work-together}

- **Threshold** décide **quand** il agit ; **Ratio** et **Range** décident **de combien** : plus le son descend sous le seuil et plus le
  ratio est élevé, plus il est abaissé, sans jamais dépasser la valeur de **Range**.
- Dans le temps : il s'ouvre selon l'**Attack** dès que le son remonte ; quand le son redescend, il attend la durée du **Hold**, puis se
  referme selon le **Release**. Chaque nouvelle remontée relance le **Hold**.
- Dans une chaîne, placez-le avant les effets qui font remonter les sons faibles (un [Compressor](#doc/guides/compressor), une
  [Saturation / Distortion](#doc/guides/saturation)) et avant une réverbération ou un écho, pour que leurs queues ne soient pas coupées.

## Usages cinématographiques {#cinematic-uses}

- Nettoyer un dialogue enregistré dans une pièce bruyante : **Voice Gate**, puis baissez le seuil jusqu'à ce que les mots les plus
  faibles ouvrent le gate.
- Un silence net, « studio », entre les répliques (un animateur radio, une voix d'annonce de jeu vidéo) : **Hard Gate**, avec un
  **Hold** plus long si les fins de mots sont coupées.
- Garder l'ambiance de la pièce, mais plus discrète : **Expander** (2:1, **Range** de 18 dB) : le fond est abaissé, pas supprimé.

## Limites {#limitations}

- Les deux canaux d'une piste stéréo s'ouvrent et se ferment ensemble, d'après le plus fort.
- Il réagit au son à mesure qu'il arrive, sans anticipation : il n'ajoute aucun retard, mais un mot qui surgit d'une pause profonde
  arrive en fondu, sur la durée de l'**Attack**.
- Il ne connaît que le niveau, pas la nature du son : un bruit fort au-dessus du seuil l'ouvre, et un mot faible sous le seuil est
  abaissé. Si les fins de mots douces sont coupées, baissez le seuil, ou allongez le **Hold** et le **Release**.
