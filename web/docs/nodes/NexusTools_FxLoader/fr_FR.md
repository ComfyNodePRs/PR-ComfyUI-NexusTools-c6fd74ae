# FX Loader - NexusTools {#fx-loader-nexustools}

Construit une chaîne d'effets audio (un compresseur, un limiteur, un de-plosive…) pour une piste ou pour le master d'un [Mixer](#doc/nodes/NexusTools_Mixer), ou pour une section d'un [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

Le FX Loader contient la liste des effets, leur ordre et leurs réglages, mais pas d'audio. La tranche à laquelle il est relié joue la
chaîne en direct pendant l'écoute et l'applique à l'exécution du workflow. Les réglages de chaque effet se font dans cette tranche (voir
[Où se trouvent les réglages](#where-the-settings-are)).

| Sortie | Description |
| --- | --- |
| `fx` | La chaîne d'effets. Reliez-la à une entrée **FX** : sur un Mixer, `track_1_fx` ... `track_10_fx` pour une piste, `master_fx` pour le master ; sur un Voice Changer, l'entrée **FX** de la section Master, New voice ou Original voice. |

Le node n'a aucune entrée. Sa chaîne est enregistrée avec le workflow. (Un ancien workflow peut encore avoir un lien sur l'entrée masquée
`chain` : ce lien est conservé, un avertissement le signale au chargement du workflow, et il vaut mieux le supprimer.)

![Un FX Loader qui contrôle Track 1 : l’onglet FX avec un ? sur chaque effet, et une chaîne avec le preset Walkie-Talkie déplié, puis Compressor](asset/help/nodes/nexustools_fx_loader_01_main.webp)

De haut en bas : trois onglets (**FX**, **Presets**, **My Presets**), un champ de recherche, la liste de la bibliothèque, puis l'en-tête
**CHAIN** et la chaîne elle-même.

## Un Loader, une tranche {#one-loader-one-strip}

Un FX Loader pilote **une seule** tranche : une piste du Mixer ou le master, ou une section du Voice Changer. Sa ligne de titre indique
laquelle, par exemple **→ Track 1**, **→ Master** ou **→ New voice**.

Un second lien depuis sa sortie `fx` est refusé : dupliquez le Loader et reliez une copie à chaque tranche. Un ancien workflow où un même
Loader alimente plusieurs tranches s'ouvre toujours, mais la ligne de titre affiche **ONE DESTINATION ONLY** en rouge, et le Mixer ou le
Voice Changer refuse de s'exécuter tant que chaque tranche n'a pas son propre Loader.

La chaîne du Loader est la chaîne de travail de la tranche. Quand un preset de Mixer ou de Voice Changer règle la tranche (par exemple
depuis un [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)), les effets du preset remplacent ce que contenait le Loader ; vous les
modifiez ensuite librement.

## La bibliothèque {#the-library}

Les trois onglets choisissent ce qu'affiche la liste (le node retient l'onglet ouvert) :

- **FX** : les effets seuls, un par un.
- **Presets** : les presets d'usine du [Cinematic FX catalogue](#doc/guides/fx_catalogue), par famille.
- **My Presets** : vos presets de chaîne enregistrés (voir [Save Chain et My Presets](#save-chain-and-my-presets)).

Le champ de **recherche** filtre l'onglet ouvert ; chaque mot saisi doit correspondre. Dans **FX**, il trouve un effet par son nom, par
les noms de ses commandes et de leurs choix, par le nom d'un preset d'usine qui l'utilise, et par quelques mots courants : *reverb* trouve
aussi Space, *delay* trouve aussi Echo. Dans **Presets**, il cherche dans les noms des presets et des familles ; dans **My Presets**, dans
les noms de vos presets.

**Un clic sur une ligne l'ajoute à la fin de la chaîne** : un effet avec ses réglages par défaut, ou un preset d'usine avec tous ses
modules. Vous pouvez ajouter le même effet ou le même preset autant de fois que vous voulez. Dans **My Presets**, un clic charge ce preset
de chaîne à la place de toute la chaîne (une confirmation vous est demandée si la chaîne n'est pas vide).

Chaque ligne commence par sa marque de couleur (voir [Marques de couleur](#colored-marks)). À son extrémité droite :

- dans **FX**, un **?** ouvre la page d'Aide de l'effet ; il n'ajoute jamais rien ;
- **ON** quand l'élément est dans la chaîne et qu'au moins un exemplaire joue, **OFF** quand tous ses exemplaires sont en bypass, plus
  **×N** quand il figure N fois dans la chaîne ;
- dans **My Presets**, **IN USE** sur le preset de chaîne d'où vient la chaîne.

Survolez un preset d'usine pour lire son info-bulle : son usage et ce que vous entendez, puis ses modules dans l'ordre (par exemple
*Device → Radio Events → Gain*).

Les effets de l'onglet **FX** :

| Effet | Guide |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## La chaîne {#the-chain}

L'en-tête **CHAIN** affiche le preset de chaîne d'où vient la chaîne (son nom, suivi de **· Modified** dès que la chaîne diffère de ce qui
a été enregistré), le nombre d'effets, et le bouton **Save Chain**.

Les lignes suivent l'ordre de traitement : la première ligne passe en premier, et chaque numéro donne la position de l'effet. Un effet
seul occupe une ligne :

- sa marque, son numéro et son nom ;
- **ON** / **OFF** : OFF met l'effet en bypass (ses réglages sont conservés) ;
- **↑** / **↓** : le monter ou le descendre ;
- **✕** : le supprimer.

**Un preset d'usine forme un groupe repliable** : **▸** / **▾** affiche ou masque ses modules, puis viennent sa marque, son numéro, son
nom et son nombre de modules, et **ON** / **OFF**, **↑** / **↓** et **✕** pour tout le preset. Déplié, chaque module a ses propres
**ON** / **OFF**, **↑** / **↓** (à l'intérieur du preset) et **✕**. Dès que vous modifiez un module (un réglage, l'ordre, ON / OFF, un
module supprimé), la marque du preset passe au rouge et son nom affiche **· Modified**.

**Glissez-déposez** une ligne pour réorganiser la chaîne : lâchez-la sur la moitié haute d'une autre ligne pour la placer avant, sur la
moitié basse pour la placer après. L'en-tête d'un preset déplace tout le preset ; un module ne se déplace qu'à l'intérieur de son preset.

Une chaîne vide, ou dont tous les effets sont sur OFF, laisse l'audio inchangé.

## Save Chain et My Presets {#save-chain-and-my-presets}

**Save Chain** conserve toute la chaîne -- ses effets, ses presets, leurs réglages, leur ordre et leur état ON / OFF -- sous la forme d'un
preset de chaîne personnel, listé dans **My Presets** dans tous les workflows. Le bouton ouvre un menu :

- **Save as new chain preset…** demande un nom. Un nom déjà pris est refusé : choisissez-en un autre.
- **Update "\<name\>"**, affiché quand la chaîne vient de l'un de vos presets de chaîne, remplace ce preset par la chaîne dans son état
  actuel.

Un enregistrement n'écrase jamais un preset par surprise : seul **Update** en remplace un, et seulement quand vous le choisissez.

Un preset de chaîne n'est pas un **Profile** : un Profile contient les réglages d'un seul effet et s'enregistre avec **Save Profile**
dans la zone FX de la tranche ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)) ; un preset de chaîne contient toute la chaîne.

## Marques de couleur {#colored-marks}

Les mêmes marques servent sur le FX Loader (bibliothèque et chaîne) et dans la zone FX des tranches du Mixer et du Voice Changer :

| Marque | Signification | Dans la zone FX de la tranche |
| --- | --- | --- |
| ◆ bleu | Un effet seul | Son onglet a un bord gauche bleu. |
| ★ orange | Un preset d'usine, tel qu'ajouté | Les onglets de ses modules sont encadrés en orange. |
| ★ vert | Votre preset de chaîne, tel qu'enregistré | Son nom, à droite de la rangée d'onglets. |
| ★ rouge | Un preset modifié depuis son ajout ou son enregistrement (**· Modified**) | Le cadre, ou le nom du preset de chaîne, passe au rouge. |

## Où se trouvent les réglages {#where-the-settings-are}

Le FX Loader construit la chaîne ; **les réglages de chaque effet se font dans la tranche à laquelle il est relié**. Ouvrez la zone
**FX** de cette piste ou du Master du Mixer ([EQ et FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)), ou de cette section du Voice Changer.
Elle affiche un onglet par effet, les réglages de l'effet sélectionné avec ses **Profile**, **Save Profile** et **Load Profile**
([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)), et un **?** qui ouvre la page d'Aide de cet effet. Ce que vous y modifiez est
enregistré dans ce FX Loader, et vous l'entendez aussitôt.

Dans le Mixer, la chaîne d'une piste passe après l'EQ de la piste et avant son **Pan** ; celle du master, après le Master EQ et avant le
Master Level. Dans une section du Voice Changer, la chaîne passe après l'EQ de la section.
