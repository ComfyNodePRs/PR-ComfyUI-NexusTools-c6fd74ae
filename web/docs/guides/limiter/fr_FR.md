# Limiter {#limiter}

Le Limiter maintient chaque échantillon du son au niveau du plafond (**Ceiling**) ou en dessous : seules les crêtes qui le
dépasseraient sont réduites, et le moins longtemps possible. Sous le plafond, le son n'est pas modifié. C'est le filet de sécurité de
fin de chaîne : plus de volume, sans écrêtage (le craquement dur d'un son poussé au-delà du niveau numérique maximal).

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le
champ de recherche) et cliquez sur **Limiter** : il s'ajoute à la fin de la **CHAIN**, qui est en général sa place. De nombreux presets
d'usine de l'onglet **Presets** se terminent déjà par lui (voir [Usages cinématographiques](#cinematic-uses) et le
[catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur
le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec ses
commandes en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à
droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Après tout ce qui fait monter le niveau ([Gain](#doc/guides/gain), le **Makeup** d'un Compressor,
  [Saturation / Distortion](#doc/guides/saturation)) : il empêche les crêtes d'écrêter au-dessus de 0 dBFS, le niveau maximal que peut
  contenir l'audio numérique.
- Sur le master, en dernier : un niveau maximal fixe pour tout le mixage.
- Pour rendre une voix plus forte dans l'ensemble : montez le niveau en amont, et laissez-le saisir les crêtes.
- Pour équilibrer mots forts et mots faibles, utilisez plutôt le [Compressor](#doc/guides/compressor), qui agit sur l'ensemble du
  niveau et pas seulement sur les crêtes. Pour un simple changement de volume, [Gain](#doc/guides/gain).

## Réglages {#settings}

![L'onglet Limiter de la zone FX d'une tranche du Mixer, profil Balanced](asset/help/nodes/nexustools_fx_limiter_01_main.webp)

- **Profile** : les profils d'usine **Transparent**, **Balanced** (par défaut) et **Fast**, puis vos propres presets enregistrés. Dès
  que vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs actuelles
  dans la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Ceiling** (le plafond ; -12 à 0 dBFS, par pas de 0,1 dB ; -1 dBFS par défaut) : le niveau le plus haut qu'un échantillon peut
  atteindre. **Plus bas** : davantage de crêtes sont réduites, et le résultat est moins fort. **Plus haut** : plus fort, plus près de
  0 dBFS. -1 dBFS est une valeur courante (voir [Limites](#limitations)).
- **Release** (le relâchement ; 10 à 1000 ms ; 100 ms par défaut) : la vitesse à laquelle le niveau remonte après une crête. **Plus
  court** : plus fort dans l'ensemble, mais une limitation poussée peut s'entendre sous forme de pompage (le niveau qui monte et descend
  de façon audible) ou de distorsion. **Plus long** : plus lisse et plus propre, mais le son reste réduit plus longtemps après chaque
  crête.

| Profil | Ceiling | Release |
|---|---|---|
| Transparent | -1,0 dBFS | 200 ms |
| Balanced | -1,0 dBFS | 100 ms |
| Fast | -0,5 dBFS | 50 ms |

## Comment les réglages interagissent {#how-the-settings-work-together}

- Le Limiter ne monte jamais le niveau de lui-même : plus vous l'attaquez fort (un [Gain](#doc/guides/gain) en amont), plus il
  travaille. Quelques dB de réduction sur les crêtes passent inaperçus ; bien au-delà, le son s'aplatit et la limitation s'entend.
- **Ceiling** fixe le niveau maximal ; **Release** décide seulement de la façon dont le son revient après chaque crête.

## Usages cinématographiques {#cinematic-uses}

- Les presets **Processing** **Clean Dialogue**, **Advertising**, **Movie Trailer**, **Voice Over**, **Radio Announcer**,
  **News Broadcast**, **Street Interview**, **Podcast** et **ASMR** se terminent par un Limiter à -1 dBFS (**Release** de 50 à 150 ms), juste après un
  [Gain](#doc/guides/gain) qui fixe leur volume. **Cinema Dialogue** garde plus de marge : -2 dBFS.
- Une voix radio rapide et forte : le profil **Fast**, ou le **Release** de 50 ms d'**Advertising** et de **Radio Announcer**.

## Limites {#limitations}

- Il anticipe de 5 ms (lookahead) : il lit le son un peu avant de le restituer, si bien qu'une crête est déjà réduite quand elle
  arrive. Pendant la lecture du Mixer, la tranche qui le porte est donc en retard de 5 ms ; le Mixer retarde les autres pistes d'autant,
  et tout reste synchrone. Les sorties de l'exécution, elles, ne sont pas retardées du tout. Ce retard demeure quand le Limiter est sur
  **OFF** : l'activer ou le désactiver ne décale donc jamais la piste.
- Le niveau chute d'un seul coup, 5 ms avant la crête (il n'y a pas de réglage **Attack**). Une très forte réduction peut s'entendre
  comme un clic ou un craquement : baissez plutôt le niveau qui l'attaque.
- Il contrôle le niveau de chaque échantillon, pas l'onde entre deux échantillons. Après la conversion en analogique, ou un export dans
  un format compressé comme le MP3 ou l'AAC, l'onde peut dépasser légèrement le plafond. C'est pourquoi on garde d'habitude un peu de
  marge, par exemple -1 dBFS.
- Les deux canaux d'une piste stéréo sont réduits ensemble, pour que l'image stéréo (la place de chaque son entre la gauche et la
  droite) ne bouge pas.
