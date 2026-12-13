# Stereo Width {#stereo-width}

Stereo Width resserre ou élargit un son stéréo. Il décompose le son en ce que les deux côtés ont en commun (le centre) et ce qui les
différencie (les côtés), puis ne monte ou ne baisse que les côtés : du mono (le même son dans les deux enceintes), en passant par
l'image d'origine, jusqu'à un son plus large et plus ouvert.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le
champ de recherche) et cliquez sur **Stereo Width** : il s'ajoute à la fin de la **CHAIN**. Aucun preset d'usine du
[catalogue](#doc/guides/fx_catalogue) ne l'utilise. Son réglage se trouve dans la zone **FX** de la tranche à laquelle le FX Loader est
relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet,
avec sa commande en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?**
tout à droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Élargir une ambiance, une musique ou une réverbération stéréo, pour qu'elle enveloppe une voix placée au centre.
- Resserrer un son stéréo trop large ou trop chargé, ou le replier en mono (un téléphone, une radio, un son qui vient d'un seul point).
- Vérifier comment un mixage passe en mono (0 %).
- Pour placer un son à gauche ou à droite, utilisez plutôt le **Pan** de la tranche, sur le [Mixer](#doc/nodes/NexusTools_Mixer). Il
  ne rend pas stéréo une voix mono : une piste mono n'est pas modifiée.

## Réglages {#settings}

![L'onglet Stereo Width de la zone FX d'une tranche du Mixer, profil Natural](<asset/help/nodes/nexustools_fx_stereo width_01_main.webp>)

- **Profile** : les profils d'usine **Mono**, **Natural** (par défaut) et **Wide**, puis vos propres presets enregistrés. Dès que vous
  touchez la commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre la valeur actuelle dans la liste
  **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Width** (0 à 200 %, par pas de 1 % ; 100 % par défaut) : **0 %** donne du mono, **100 %** laisse le son inchangé ; au-delà de 100 %,
  les côtés sont plus forts (200 % les double). **Plus haut** : plus large et plus ouvert, mais le centre est moins solide. **Plus bas** :
  plus étroit et plus resserré. Entre 120 et 150 %, une ambiance s'élargit sans sonner creux.

| Profil | Width |
|---|---|
| Mono | 0 % |
| Natural | 100 % |
| Wide | 140 % |

## Comment les réglages interagissent {#how-the-settings-work-together}

- Ce qui est identique des deux côtés, comme une voix au centre, n'est modifié à aucune valeur de **Width**.
- Placé après une réverbération ou un écho stéréo dans la chaîne, il élargit ou resserre aussi leurs queues.

## Usages cinématographiques {#cinematic-uses}

- Une ambiance de ville, de forêt ou de foule plus large derrière un dialogue : **Wide** (140 %) sur la piste d'ambiance, la voix
  laissée telle quelle.
- Une scène de souvenir ou de rêve qui s'ouvre : une valeur de **Width** élevée sur la musique ou la réverbération, la voix au centre.
- Un son entendu par un seul haut-parleur (une radio dans la pièce, un téléphone) : **Mono**, avant l'effet d'appareil.

## Limites {#limitations}

- Avec plus de deux canaux, seuls les deux premiers (gauche et droite) sont traités ; les autres passent inchangés.
- Élargir peut faire monter les crêtes, jusqu'au-delà de 0 dBFS (le niveau maximal que peut contenir l'audio numérique), et le niveau
  n'est jamais corrigé à votre place : ajoutez un [Limiter](#doc/guides/limiter) après lui quand le résultat approche de ce niveau.
- Un réglage très large peut sonner creux, et le mixage change alors davantage à l'écoute en mono (sur le haut-parleur d'un téléphone,
  par exemple) : la largeur ajoutée disparaît.
- Il n'ajoute aucun retard ; l'exécution donne ce que vous avez entendu en direct.
