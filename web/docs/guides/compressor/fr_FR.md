# Compressor {#compressor}

Le Compressor resserre la dynamique : dès que le son dépasse le seuil (**Threshold**), son niveau est réduit, en douceur ou plus
fermement. Une voix paraît plus proche, plus régulière et plus facile à suivre sous la musique ; les passages faibles ne sont pas
modifiés.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le
champ de recherche) et cliquez sur **Compressor** : il s'ajoute à la fin de la **CHAIN**. De nombreux presets d'usine de l'onglet
**Presets** le contiennent déjà (voir [Usages cinématographiques](#cinematic-uses) et le [catalogue](#doc/guides/fx_catalogue)). Ses
réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer)
ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec ses commandes en dessous. Chaque
modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à droite de la rangée d'onglets
de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Une voix qui alterne mots faibles et mots appuyés : il ramène les plus forts, et toute la réplique se tient à un même niveau.
- Des dialogues ou une narration qui doivent rester intelligibles sur une musique ou une ambiance : niveau plus régulier, plus de
  présence.
- Une voix « radio » ou « bande-annonce » : un seuil bas, un ratio élevé et une attaque courte donnent le son dense et très en avant de
  la radio et de la pub.
- Pour bloquer les crêtes au-dessus d'un niveau fixe, utilisez plutôt le [Limiter](#doc/guides/limiter). Pour baisser le bruit de
  fond entre les phrases, le [Gate / Expander](#doc/guides/gate_expander). Pour un simple changement de volume,
  [Gain](#doc/guides/gain).

## Réglages {#settings}

![L'onglet Compressor de la zone FX d'une tranche du Mixer, profil Balanced](asset/help/nodes/nexustools_fx_compressor_01_main.webp)

- **Profile** : les profils d'usine **Gentle**, **Balanced** (par défaut) et **Strong**, puis vos propres presets enregistrés. Dès que
  vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs actuelles dans
  la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, le seuil ; -60 à 0 dB, par pas de 0,5 dB ; -18 dB par défaut) : le niveau au-dessus duquel le son est réduit.
  **Plus bas** : une plus grande part du son est réduite ; le résultat est plus dense et plus plat. **Plus haut** : seuls les mots les
  plus forts sont touchés. Pour la voix, -30 à -18 dB est un point de départ courant.
- **Ratio** (1:1 à 20:1, par pas de 0,1 jusqu'à 5:1, puis de 0,5 ; 4:1 par défaut) : la fermeté avec laquelle la partie qui dépasse le
  seuil est réduite. À 4:1, un son qui dépasse le seuil de 4 dB ne le dépasse plus que de 1 dB en sortie. **Plus haut** : plus ferme,
  plus plat, plus « écrasé ». **Plus bas** : plus doux et plus naturel. 2:1 à 3:1 convient à un dialogue naturel, 4:1 à 6:1 à une voix
  radio. À 1:1, rien n'est compressé ; si **Makeup** est aussi à 0 dB, le son ressort strictement identique.
- **Knee** (le coude ; 0 à 24 dB, par pas de 0,5 dB ; 6 dB par défaut) : la progressivité avec laquelle la compression s'installe.
  **0 dB** : elle démarre d'un coup au seuil (coude dur), ce qui peut s'entendre sur les mots forts. **Plus haut** : elle s'installe
  progressivement dans une zone autour du seuil, en commençant une demi-valeur de **Knee** en dessous : plus doux, moins perceptible.
- **Attack** (l'attaque ; 0,1 à 200 ms ; 10 ms par défaut) : la vitesse à laquelle il réduit le son quand celui-ci monte. **Plus
  court** : il saisit le tout début de chaque mot, mais la voix devient plus terne, et sur une voix grave les basses peuvent distordre.
  **Plus long** : l'attaque de chaque mot passe avant la réduction : plus de punch.
- **Release** (le relâchement ; 10 à 2000 ms ; 120 ms par défaut) : la vitesse à laquelle le niveau revient quand le son redescend.
  **Plus court** : plus dense, mais on peut entendre le niveau monter et descendre (c'est ce qu'on appelle le pompage). **Plus long** :
  plus lisse, mais un mot fort peut tasser le mot faible qui le suit.
- **Makeup** (le gain de compensation ; -12 à +24 dB, par pas de 0,5 dB ; 0 dB par défaut) : un gain ajouté après la compression. La
  compression fait baisser le niveau, et **Makeup** n'est jamais réglé à votre place : montez-le jusqu'à ce que le passage du Compressor
  sur **ON** / **OFF** donne le même volume perçu. Sinon, la version la plus forte paraît toujours meilleure.

| Profil | Threshold | Ratio | Attack | Release | Knee | Makeup |
|---|---|---|---|---|---|---|
| Gentle | -18 dB | 2:1 | 20 ms | 180 ms | 12 dB | 0 dB |
| Balanced | -18 dB | 4:1 | 10 ms | 120 ms | 6 dB | 0 dB |
| Strong | -24 dB | 6:1 | 5 ms | 100 ms | 6 dB | 0 dB |

## Comment les réglages interagissent {#how-the-settings-work-together}

- **Threshold** et **Ratio** fixent la quantité de réduction : plus le seuil est bas et le ratio élevé, plus le son est réduit. **Knee**
  ne fait qu'adoucir le début de la compression ; **Attack** et **Release** ne règlent que la vitesse à laquelle elle suit le son.
- C'est le signal d'entrée qui détermine la quantité de travail : un [Gain](#doc/guides/gain) en amont, ou un enregistrement plus fort,
  fait passer une plus grande part du son au-dessus du seuil.

## Usages cinématographiques {#cinematic-uses}

- Dialogue propre, de cinéma ou de documentaire : les presets **Processing** **Clean Dialogue** (-24 dB, 2,5:1), **Cinema Dialogue**
  (-22 dB, 3:1) et **Documentary** (-24 dB, 2:1, lent : 20 ms / 250 ms) compressent en douceur après un [Tone](#doc/guides/tone).
- Radio et pub : **Advertising** (-28 dB, 6:1, 3 ms / 80 ms), **Movie Trailer** (-30 dB, 6:1), **Radio Announcer** (-30 dB, 5:1),
  **News Broadcast** et **Voice Over** compressent plus fort, puis un [Gain](#doc/guides/gain) et un [Limiter](#doc/guides/limiter)
  terminent la chaîne.
- **Podcast** enchaîne deux Compressors : un lent (-26 dB, 3:1) pour le niveau général, puis un rapide (-14 dB, 6:1, 2 ms) qui ne saisit
  que les crêtes. **ASMR** (-30 dB, 3:1, **Knee** doux de 10 dB) rapproche les moindres détails.
- **Street Interview** compresse modérément (-26 dB, 2.5:1, 15 ms / 150 ms) et garde une dynamique plus naturelle que **News Broadcast**.
- **Inner Voice** (**Creative**) compresse avec 4 dB de **Makeup** avant une modulation et un espace, pour une voix intérieure proche
  et intime.

## Limites {#limitations}

- Les deux canaux d'une piste stéréo sont réduits ensemble, d'après le plus fort, pour que l'image stéréo (la place de chaque son entre
  la gauche et la droite) ne bouge pas.
- Il réagit au son à mesure qu'il arrive, sans anticipation : il n'ajoute aucun retard, mais avec une attaque longue, le tout premier
  instant d'un son fort passe sans être réduit.
- Il n'empêche pas la sortie de dépasser 0 dBFS (le niveau maximal que peut contenir l'audio numérique ; **Makeup** peut l'y pousser).
  Placez un [Limiter](#doc/guides/limiter) après lui.
- L'exécution donne exactement ce que vous avez entendu en direct.
