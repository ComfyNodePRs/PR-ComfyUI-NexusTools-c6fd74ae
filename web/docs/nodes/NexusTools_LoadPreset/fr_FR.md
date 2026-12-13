# Load & Save Preset - NexusTools {#load-save-preset-nexustools}

Chargez un preset depuis un texte JSON et transmettez-le à un Mixer ou à un Voice Changer, ou enregistrez les réglages actuels d'un
Mixer ou d'un Voice Changer dans un fichier preset.

Servez-vous-en pour retrouver les mêmes réglages de mixage ou de voix dans un autre workflow, ou pour les partager. Un preset est de
l'un de ces quatre types :

- un preset **Track** : une piste de Mixer, ou une section de Voice Changer ;
- un preset **Master** : le master d'un Mixer ou d'un Voice Changer ;
- un preset **général** : un Mixer entier, toutes ses pistes et son master ;
- un preset **Voice Changer** : un Voice Changer entier, Speed et Pitch compris.

Le node a deux modes, choisis selon ce qui y est relié :

| Mode | Quand | Ce qu'il fait |
| --- | --- | --- |
| **Load** | rien sur `master_preset_in` / `track_preset_in` / `preset_in` | Lit un preset en JSON (saisi, collé, chargé depuis un fichier ou reçu par un `preset_json` relié), le vérifie et le transmet à un Mixer ou à un Voice Changer. |
| **Save** | un Mixer ou un Voice Changer sur `master_preset_in`, `track_preset_in` ou `preset_in` | Affiche ces réglages en JSON, en direct, et les écrit dans un fichier quand vous cliquez sur **Save**. |

Le bouton **Load** devient **Save** en mode Save, et inversement. Les workflows enregistrés avec l'ancien node **Load Preset** s'ouvrent
sans changement : c'est le même node ; son ancien titre par défaut prend le nouveau nom, et un titre que vous avez choisi est conservé.

![Load & Save Preset avec un preset Track du Mixer dans son éditeur, ses boutons et le statut Valid Mixer Track preset](asset/help/nodes/nexustools_load_preset_01_main.webp)

## Sockets {#sockets}

| Socket | Type | Ce que c'est |
| --- | --- | --- |
| `master_preset_in` (entrée) | Master preset | Mode Save : la sortie `master_preset` d'un Mixer ou d'un Voice Changer, lue en direct. |
| `track_preset_in` (entrée) | Track preset | Mode Save : une sortie `track_N_preset` d'un Mixer ou d'un Voice Changer, lue en direct. |
| `preset_json` (entrée) | STRING | Mode Load : un texte JSON venant de n'importe quelle sortie STRING. Seul un preset **Track**, **Master** ou **général** du Mixer NexusTools (vérifié avec les règles du Mixer, schéma 1 à 11) ou un preset **Voice Changer** est accepté. |
| `preset_in` (entrée) | preset | Mode Save : la sortie `preset` d'un Mixer (son preset général) ou d'un Voice Changer (son preset Voice Changer), lue en direct. |
| `master_preset_out` (sortie) | Master preset | Mode Load : le preset Master du JSON, pour une entrée `master_preset`. |
| `track_preset_out` (sortie) | Track preset | Mode Load : le preset Track du JSON, pour une entrée `track_N_preset` (plusieurs pistes possibles). |
| `preset_out` (sortie) | preset | Mode Load : le preset général ou Voice Changer du JSON, pour l'entrée `preset` d'un Mixer ou d'un Voice Changer. |

Les workflows enregistrés avant ces noms gardent leurs liens tels quels : chaque lien reste sur le même type de preset (un Track reste
un Track, un Master reste un Master) ; seuls les noms affichés ont changé. Pour les prompts API, les ids des sockets n'ont pas changé :
les entrées sont `master_source`, `track_source`, `text` et `mixer_source` (pour `preset_in`) ; les sorties sont désignées par leur
index, 0 pour le preset Track, 1 pour le preset Master, 2 pour `preset_out` (ajoutée après les deux autres, pour que les anciens liens
ne bougent jamais).

## Mode Load {#load-mode}

Le node transforme un texte JSON en preset et l'envoie par la sortie qui correspond à son type. Reliez par exemple `track_preset_out` à
l'entrée `track_N_preset` d'un Mixer : cette piste prend alors les réglages du preset (régions, Loop, Level, Pan, Enabled, Mute, Solo,
FULL / TRIM / MERGE, EQ, chaîne FX).

Tant que le JSON est valide, les pistes du Mixer reliées l'affichent et le jouent aussitôt, sans exécution. Tant qu'il est invalide (en
cours de saisie), elles gardent le dernier JSON valide, jamais un morceau d'un JSON invalide. Un texte relié qui n'est connu qu'à
l'exécution n'atteint le Mixer qu'après une exécution.

### Source {#source}

Le node lit un seul texte JSON :

- l'entrée `preset_json` (n'importe quelle sortie STRING, un node Text par exemple), tant qu'elle est connectée ;
- sinon, son propre éditeur.

Tant que `preset_json` est connectée, l'éditeur passe en **lecture seule** et affiche le texte reçu : aussitôt s'il vient d'un simple
node de texte (String, String (Multiline), un Primitive), sinon une fois qu'une exécution l'a transmis. Copy fonctionne toujours ;
Replace, Load, Clear, Template et Var sont indisponibles. Votre propre texte est conservé et revient quand vous déconnectez l'entrée. Le
node ne déconnecte jamais rien de lui-même.

Un nouveau node démarre avec un éditeur vide. Le texte est conservé exactement tel que vous l'avez écrit : indentation, retours à la
ligne et caractères Unicode compris.

### Sorties {#outputs}

Le champ `preset_kind` du JSON décide de la sortie qui le transmet :

| Sortie | Fournit | À relier à |
| --- | --- | --- |
| `master_preset_out` | un preset Master (`nexustools_mixer_master`) | une entrée `master_preset` |
| `track_preset_out` | un preset Track (`nexustools_mixer_track`) | une entrée `track_N_preset` |
| `preset_out` | un preset général (`nexustools_mixer`) ou un preset Voice Changer (`nexustools_voice_changer`) | l'entrée `preset` d'un Mixer ou d'un Voice Changer |

Les sorties qui ne correspondent pas au JSON ne fournissent rien. Non reliées, elles sont sans effet. Reliées, elles arrêtent
l'exécution au node qu'elles alimentent, avec un message qui indique la bonne sortie ; la ligne d'état vous prévient en rouge dès
avant l'exécution (par exemple "connect master_preset_out, not track_preset_out").

Quand chaque type prend effet :

- un preset Track : aussitôt, en aperçu sur le Mixer, sans exécution ;
- un preset Master : à l'exécution suivante ;
- un preset général : à l'exécution suivante (voir [Preset général](#general-preset)) ;
- un preset Voice Changer sur un Voice Changer : aussitôt, sans exécution (voir [Preset Voice Changer](#voice-changer-preset)).

N'utilisez qu'une sortie à la fois. `track_preset_out` peut alimenter plusieurs pistes, mais tant qu'elle a un lien, un lien partant
d'une autre sortie est refusé avec un message (et inversement) : déconnectez d'abord l'autre sortie. Un workflow qui a déjà des liens
sur plusieurs sorties s'ouvre sans changement, avec un avertissement, et la ligne d'état reste rouge tant qu'il en reste plus d'une.
Quand le JSON change de type, les liens restent en place ; la ligne d'état indique quelle sortie utiliser.

## Mode Save {#save-mode}

Reliez la sortie `master_preset` d'un Mixer ou d'un Voice Changer à `master_preset_in`, une sortie `track_N_preset` à
`track_preset_in`, ou sa sortie `preset` à `preset_in`. Sur un Mixer, `preset` est le preset général (toutes les pistes et le master) ;
sur un Voice Changer, c'est le preset Voice Changer (tous ses réglages, Speed, Pitch, Auto / Manual et Stereo Position compris).

- **En direct, sans exécution.** L'éditeur affiche ces réglages en **lecture seule**, exactement comme les écrit le **Save JSON** du
  Mixer lui-même (dans son panneau ⚙) : régions, Loop, Level, Pan, Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ et les FX que joue
  la tranche. Chaque modification faite sur le Mixer s'affiche aussitôt : un fader ou un **Pan** en cours de déplacement, une région
  dessinée ou déplacée, une bande d'EQ, un FX ajouté ou réglé dans son FX Loader, un preset chargé sur le Mixer. Aucun Queue Prompt
  n'est nécessaire, et le workflow n'est pas marqué comme modifié.
- **Save** écrit le JSON affiché dans un fichier, seulement quand vous cliquez dessus. Si le navigateur propose une boîte de dialogue
  d'enregistrement (Chrome ou Edge, avec ComfyUI ouvert en `localhost` ou en https), vous choisissez le dossier et le nom, et le
  navigateur demande confirmation avant de remplacer un fichier ; annuler n'écrit rien. Le nom proposé est
  `nexustools_mixer_track_N_preset.json`, `nexustools_mixer_master_preset.json` ou `nexustools_mixer_preset.json` ; pour un Voice
  Changer, `nexustools_voice_changer_preset.json` (son preset Voice Changer) ou `nexustools_voice_changer_..._preset.json`. Les autres
  navigateurs téléchargent le fichier dans leur dossier de téléchargement, ce qui ne remplace jamais un fichier.
- **Votre propre JSON est conservé.** Copy fonctionne toujours ; Replace, Clear, Template et Var sont indisponibles. Déconnectez la
  source et l'éditeur réaffiche le JSON qu'il avait en mode Load.
- Un workflow enregistré se rouvre en mode Save et suit de nouveau le Mixer.

### Connexions {#connections}

| Autorisé | Refusé, avec un message |
| --- | --- |
| une seule source : `master_preset_in`, `track_preset_in`, `preset_in` **ou** `preset_json` | une deuxième source alors qu'une première est reliée |
| `master_preset_in` / `track_preset_in` / `preset_in` depuis les sorties de preset d'un Mixer ou d'un Voice Changer | tout autre node sur ces entrées |
| `track_preset_out` vers plusieurs pistes (mode Load) | une sortie alors qu'une source est reliée, une source alors qu'une sortie est reliée |

Rien n'est jamais déconnecté à votre place : un lien refusé n'est tout simplement pas créé. Un node qui lit un Mixer ne fournit aucun
preset : une boucle passant par un Mixer est donc impossible.

### Limites connues {#known-limits}

- **Subgraphs** : une source atteinte à travers la frontière d'un subgraph ne peut pas être lue. La ligne d'état l'indique en rouge,
  l'éditeur est vide et Save est indisponible, pour qu'un ancien texte ne soit jamais présenté comme l'actuel. Reliez le Mixer
  directement.
- **Boîte de dialogue d'enregistrement** : Firefox, Safari, ou ComfyUI ouvert par son adresse IP en http n'en proposent pas ; le fichier
  est alors téléchargé.
- `master_preset_in`, `track_preset_in` et `preset_in` ne sont lus que par le navigateur : l'exécution ne s'en sert jamais, et un node
  en mode Save ne s'exécute pas.

## Preset général {#general-preset}

Le preset général (`preset_kind` `nexustools_mixer`) est ce que fournit la sortie `preset` d'un Mixer ; l'entrée `preset` d'un Mixer et
celle d'un Voice Changer l'acceptent. Pour les dix pistes, il contient tous les réglages de section : régions, Loop, Level, Pan,
Enabled, Mute, Solo, FULL / TRIM / MERGE, EQ et chaîne FX. Pour le master : ses régions et sa région de lecture, Loop, Level, timeline,
EQ et FX.

Sur un **Voice Changer**, la piste 1 règle New voice et la piste 2 Original voice ; les autres pistes ne servent pas, et Enabled, Mute
et Solo restent toujours sur on / off / off, quoi que dise le preset. Un preset général ne contient **ni** Speed, ni Pitch, ni
Auto / Manual, ni Stereo Position : sur un Voice Changer, ces réglages restent tels quels, et le Voice Changer le signale tant qu'un
preset général est relié. Un preset ne contient jamais d'audio, de voix, de modèle, de conversion ni de résultat.

Usage type : la sortie `preset` d'un Mixer → `preset_in` → **Save** (un fichier `.json`) ; plus tard, le fichier → **Load** →
`preset_out` → l'entrée `preset` d'un Mixer (ou d'un Voice Changer). Les sections du node qui le reçoit sont réglées à l'exécution
suivante (d'ici là, elles affichent "Set by the connected preset at the next run"). Ensuite, modifiez-les librement : le même preset
n'écrase jamais vos modifications, un autre preset les règle de nouveau.

## Preset Voice Changer {#voice-changer-preset}

Le preset Voice Changer (`preset_kind` `nexustools_voice_changer`) contient un Voice Changer entier : c'est ce que fournit sa sortie
`preset`.

| Partie | Ce qu'elle contient |
| --- | --- |
| `new_voice`, `original_voice` | régions, Loop, Level, Pan, FULL / TRIM / MERGE, EQ, chaîne FX, **Speed** et **Pitch** |
| `master` | régions et région de lecture, Loop, Level, FULL / TRIM / MERGE, EQ, chaîne FX, **Speed** et **Pitch** |
| `volume`, `stereo` | **Auto / Manual** et **Stereo Position** |

Il ne contient jamais : l'audio, une voix, le modèle, une conversion ou un résultat, Pause | Pass, les réglages d'affichage (couleurs,
hauteurs, sections repliées, LEVEL MATCH ouvert ou fermé), ni Enabled, Mute et Solo (toujours on / off / off sur un Voice Changer). Un
champ absent prend sa valeur par défaut. Un champ inconnu, un **Speed** hors de 0,5 à 2 ou un **Pitch** hors de -12 à +12 demi-tons
est refusé, avec la raison.

Usage type : la sortie `preset` d'un Voice Changer → `preset_in` → **Save** (un fichier `.json`) ; plus tard, le fichier → **Load** →
`preset_out` → l'entrée `preset` d'un autre Voice Changer. Ses sections, Speed et Pitch, Auto / Manual et Stereo Position sont **réglés
aussitôt**, sans exécution et sans conversion. Ensuite, modifiez-les librement : le même preset n'écrase jamais vos modifications (même
après avoir enregistré puis rouvert le workflow), un autre preset les règle de nouveau ; **Reset All** revient aux Speed et Pitch du
preset. L'entrée `new_voice_preset` / `original_voice_preset` / `master_preset` propre à une section l'emporte pour cette section.

Sur un **Mixer**, un preset Voice Changer règle la Track 1 (New voice), la Track 2 (Original voice) et le master. Ses Speed, Pitch,
Auto / Manual et Stereo Position ne sont pas appliqués, puisque le Mixer n'a pas ces réglages, et le Mixer le signale.

## Boutons {#buttons}

- **Copy** : copie tout le JSON dans le presse-papiers. Rien d'autre ne change.
- **Replace** : remplace tout le JSON par le texte du presse-papiers (jamais ajouté à la suite ni fusionné). Si le navigateur refuse
  l'accès au presse-papiers, un message le signale et le JSON reste inchangé : collez plutôt avec Ctrl+V dans l'éditeur.
- **Load** : remplace le JSON par un fichier `.json` local, exactement tel qu'il est écrit. Le fichier est seulement lu : rien n'est
  envoyé ni enregistré. En mode Save, ce bouton devient **Save** (voir [Mode Save](#save-mode)).
- **Clear** : vide le JSON. La sortie reste alors indisponible jusqu'à ce qu'un preset valide soit de nouveau écrit.
- **Template** : remplace le JSON par un exemple de preset aux valeurs par défaut, au format actuel (schéma 11), selon la sortie
  reliée :
  - seulement `master_preset_out` : un preset Master (le master par défaut d'un Mixer, tous les champs) ;
  - seulement `preset_out` : un preset général (un Mixer par défaut, dix pistes et le master), ou un preset Voice Changer (un Voice
    Changer par défaut) quand elle alimente un Voice Changer ;
  - dans tous les autres cas, y compris quand rien n'est relié : un preset Track.

  Avec plusieurs sorties reliées, il n'écrit rien et le signale : déconnectez celles dont vous n'avez pas besoin.
- **Var** : affiche ou masque le constructeur (voir [Var](#var)).

## Validation {#validation}

Le texte est vérifié pendant la saisie, et après chaque bouton, avec les règles du Mixer lui-même. La ligne sous les boutons indique :

- **Empty** : rien à lire pour l'instant (gris).
- **Valid Mixer Track preset**, **Valid Mixer Master preset**, **Valid general Mixer preset** ou **Valid Voice Changer preset**
  (vert) ; en rouge, avec "connect ..., not ...", tant que seule une autre sortie est reliée.
- **Invalid JSON** : une erreur de syntaxe, avec sa position (rouge).
- **Invalid Mixer Track preset** / **Invalid Mixer Master preset** / **Invalid general Mixer preset** / **Invalid Voice Changer
  preset** : un JSON valide qui n'est pas un tel preset, avec la raison (rouge). Par exemple un `preset_kind` incorrect, un champ
  inconnu (un preset Master a des `regions`, ou une seule `region` dans les anciens, et ni Pan, ni Enabled, ni Mute, ni Solo), des
  régions qui se chevauchent ou un **Level** hors plage.

Tant que le texte est invalide, l'éditeur est rouge ; il reste modifiable. Un texte relié invalide s'affiche lui aussi en rouge dans
l'éditeur. L'exécution vérifie de nouveau le texte : un texte vide ou invalide l'arrête avec la même raison, que le node affiche.

## Presets plus anciens {#older-presets}

Les presets Track, Master et généraux d'anciens schémas (1 à 10) que le Mixer lit encore sont acceptés ("schema N, read as schema
11"), avec les [règles du Mixer](#doc/nodes/NexusTools_Mixer#presets) pour les réglages qui leur manquaient (par exemple pas de Pan :
centré ; pas d'EQ : désactivé). L'éditeur garde votre texte tel quel ; seule la sortie passe au format actuel. Un schéma plus récent que
11 est refusé. Un preset Voice Changer lit ses sections de la même façon (d'après son `mixer_schema_version`).

## Var {#var}

Un petit formulaire pour les réglages d'un preset **Track** (avec tout autre type, il affiche "Var builds Mixer Track presets only") :

- **Regions** : une ligne par région, **Start** et **End** en secondes de la source, **×** pour la supprimer, **+ Region** pour en
  ajouter une. Le JSON les range dans l'ordre chronologique ; une ligne que vous modifiez reste à sa place jusqu'à la prochaine
  ouverture de Var. Sans région, toute la piste est jouée.
- **Loop**, **Enabled**, **Mute** et **Solo** : on / off (Mute et Solo décident seulement de ce qu'entend le master du Mixer).
- **Level** : en dB, de -60 à +12.
- **Pan** : de -1 (gauche) à +1 (droite), en passant par 0 (centre).
- **Timeline** : FULL, TRIM ou MERGE.
- **EQ** : on / off, **Preamp** et les dix bandes de 31 Hz à 16 kHz, chacune de -12 à +12 dB (l'EQ graphique du Mixer).
- La **chaîne FX** (`effects.fx_chain`) ne se modifie pas ici : elle est conservée exactement telle qu'elle est écrite. Construisez une
  chaîne FX avec un [FX Loader](#doc/nodes/NexusTools_FxLoader) et le Mixer.

Ouvrir Var lit les champs dans le JSON (un éditeur vide donne les valeurs par défaut ; un JSON invalide affiche "Fix JSON or use
Template first"). Chaque modification réécrit tout le JSON, en schéma 11. Rien n'est corrigé à votre place : des régions qui se
chevauchent ou une valeur hors plage sont écrites telles quelles et affichées en rouge. Le constructeur reste fermé tant que
`preset_json` est connectée.

## Taille du node {#node-size}

L'éditeur JSON occupe tout le node : agrandissez le node en hauteur ou en largeur et l'éditeur grandit avec lui, les boutons et la ligne
de statut restant en dessous. Un long JSON défile avec la barre de défilement à droite de l'éditeur ou avec la molette de la souris
au-dessus de l'éditeur ; la molette fait alors défiler le JSON au lieu de zoomer sur le canvas (Ctrl + molette zoome toujours). Une mise
à jour en direct en mode Save conserve votre position dans le texte et votre sélection. Le node a une taille minimale, sa taille est
enregistrée avec le workflow, et ni un long JSON ni le texte en direct du mode Save ne le redimensionnent. Ouvrir Var ajoute ses lignes
sous les boutons et agrandit le node d'autant ; le refermer lui rend cette hauteur.
