# Save Audio - NexusTools {#save-audio-nexustools}

Enregistrez un clip audio mono ou stéréo en fichier WAV, FLAC, MP3 ou Opus dans le dossier de sortie (output) de ComfyUI. Vous pouvez voir sa waveform et l'écouter dans le node.

Servez-vous-en pour garder une voix, un mixage ou tout autre son produit par votre workflow, en entier ou seulement les passages choisis avec des régions. Chaque fichier reçoit un nouveau numéro : un fichier existant n'est jamais écrasé.

Save Audio s'exécute à chaque **Run**, même si rien n'a changé : chaque **Run** (en Pass) crée un nouveau fichier.

![Save Audio après une exécution : ses réglages de nom de fichier, le format, Sample Rate, la ligne Pause | Pass et la waveform du fichier enregistré](asset/help/nodes/nexustools_save_audio_01_main.webp)

## Connexions {#connections}

| Entrée / sortie | Ce que c'est |
| --- | --- |
| `audio` | Le clip à enregistrer : **un seul** clip (batch size 1), **mono ou stéréo**. Tout autre cas arrête l'exécution avec un message. |
| `prefix` | Première partie, facultative, du nom de fichier. Saisie, ou reliée à n'importe quel texte (par exemple la sortie `Filename` de Save Video). |
| `audio` (sortie) | Ce que contient le fichier, à la fréquence d'échantillonnage propre de l'audio : sans région, l'audio reçu, inchangé ; avec des régions, leur découpe. Le **Sample Rate** choisi pour le fichier ne la modifie jamais. |

## Nom de fichier {#file-name}

Le fichier est nommé **prefix**, **filename** et **counter**, séparés par le **delimiter** : `Take_Audio_001.wav` avec le préfixe `Take`.
Une partie vide est omise : avec un préfixe vide, le fichier s'appelle `Audio_001.wav`.

| Réglage | Par défaut | Règle |
| --- | --- | --- |
| `prefix` | vide | Facultatif. |
| `delimiter` | `_` | Placé entre les parties. Peut être vide, ou une espace. |
| `digits` | 3 | De 1 à 8 : le nombre minimal de chiffres du compteur, complété par des zéros. Un compteur plus long n'est jamais tronqué (3 chiffres : `1234`). |
| `filename` | `Audio` | Ne doit pas être vide. |

Les caractères interdits dans un nom de fichier (`< > : " / \ | ? *`) et les caractères de contrôle sont remplacés par `_` ; les espaces
en début et en fin ainsi que les points finaux sont supprimés ; les accents, les espaces et les autres caractères Unicode sont conservés.
Les **sous-dossiers** se placent dans `filename` : `NexusTools/Audio` (ou `NexusTools\Audio`) enregistre `NexusTools/Audio_001.wav` dans le dossier de sortie, et `NexusTools/Voices/Audio` enregistre `NexusTools/Voices/Audio_001.wav` ; un dossier manquant est créé, et chaque dossier a son propre compteur. Ils doivent rester à l'intérieur du dossier de sortie : un lecteur (`C:`), un `/` ou un `\` au début, ou un dossier vide, `.` ou `..` est refusé. Contrairement à Save Video, le préfixe ne peut pas désigner un sous-dossier : un `/` y devient `_`.

**Compteur** : le plus grand numéro déjà utilisé pour exactement ce nom et cette extension, plus un. Les trous ne sont pas comblés (avec
`Audio_001` et `Audio_003` dans le dossier, le fichier suivant est `Audio_004`), et un fichier existant n'est jamais écrasé, même quand
deux exécutions se terminent en même temps. Chaque format a son propre compteur : `Audio_001.wav` et `Audio_001.mp3` peuvent coexister.

## Format, fréquence d'échantillonnage et qualité {#format-sample-rate-and-quality}

| Format | Encodage | Audio Quality |
| --- | --- | --- |
| `wav` (par défaut) | PCM 32 bits à virgule flottante, sans perte | non utilisé |
| `flac` | sans perte | non utilisé |
| `mp3` | Par défaut : V0 (débit variable). Un débit choisi est constant. | Default, 96, 128, 192, 256, 320 kbps |
| `opus` | Par défaut : 128 kbps. Un débit choisi sert de cible à un débit variable. | Default, 96, 128, 192, 256, 320 kbps |

**Audio Quality** (**Quality** sur le node) n'apparaît que pour MP3 et Opus ; sa valeur est conservée tant qu'il est masqué. Un fichier
Opus mono monte jusqu'à 256 kbps : 320 kbps est refusé.

**Sample Rate** est la fréquence d'échantillonnage du fichier :

- **Source** (par défaut) : la fréquence propre de l'audio. En Opus, une fréquence qu'Opus ne prend pas en charge passe à la suivante
  qu'il accepte (8, 12, 16, 24 ou 48 kHz ; au-delà de 48 kHz : 48 kHz).
- **44.1 kHz**, **48 kHz**, **96 kHz** : l'audio est rééchantillonné pour le fichier seulement, après la découpe par les régions.

Une combinaison que le format ne prend pas en charge est refusée avec un message, jamais modifiée : le MP3 monte jusqu'à 48 kHz (donc ni
96 kHz, ni, avec Source, une fréquence source supérieure à 48 kHz), et Opus n'accepte que 48 kHz parmi ces choix.

## Waveform et lecteur {#waveform-and-player}

Après une exécution, le node affiche la waveform de l'audio qu'il a **reçu**, en entier, quelles que soient ses régions, et trois
lignes :

- **Play**, **Loop**, **Keep Regions**, **FULL | TRIM | MERGE**, **Reset** (la gomme), et **Save** tant qu'un aperçu attend.
- **Start** / **End** de la région sélectionnée (un appui sur une région la sélectionne : ses deux poignées passent en rouge carmin tant qu'elle est sélectionnée), et ce que donnent les régions, par exemple **2 regions → 1.300 s**.
- Les canaux, la fréquence d'échantillonnage et la durée de l'audio, par exemple **Stereo · 48 kHz · 0:25.000** (avec **→ 44.1 kHz file** quand la fréquence du fichier diffère), le nom du fichier enregistré (ou **Ready to save** tant qu'un aperçu attend), et le temps de la tête de lecture.

La waveform est dessinée comme celles de Load Audio et de Preview Audio, et lit l'audio reçu : le fichier enregistré lui-même quand il le
contient en entier (un Pass sans région), sinon une copie sans perte de l'audio reçu, gardée dans le dossier temporaire (temp) de
ComfyUI.

- Un **clic** dans une région lance la lecture à partir de cette région (à partir de la tête de lecture si elle s'y trouve déjà) ;
  pendant la lecture, un clic dans une autre région y saute et poursuit la lecture, un clic dans la région en cours la met en pause. Un
  clic hors des régions lance ou met en pause la lecture à partir de la tête de lecture. Un clic n'agit qu'un cinquième de seconde plus
  tard, pour qu'un double-clic ne soit pas aussi compté comme un clic.
- La tête de lecture se déplace avec son **triangle** : faites-le glisser et vous entendez l'audio à l'endroit où il passe. Vous pouvez
  aussi saisir son temps dans le champ **▼ 0:00.000** de la dernière ligne, ou le faire varier avec **↑** / **↓** ou la molette, comme
  dans Start / End ; **Échap** la ramène à sa position de départ.
- **Play** lit ce que contiendra le fichier, à partir de la tête de lecture : en FULL tout l'audio, en silence hors des régions ; en TRIM du début de la première région à la fin de la dernière, blancs silencieux compris ; en MERGE les régions seules, sans les blancs. Sans région, il lit tout l'audio. La lecture s'arrête à la fin de ce qu'elle lit.
- **Loop** (le bouton à côté de Play) relance la lecture en boucle au lieu de s'arrêter. En FULL, la boucle porte sur la région
  sélectionnée (un clic en sélectionne une autre), ou sur toute la source si aucune n'est sélectionnée. En TRIM et en MERGE, elle porte
  sur tout le résultat -- du début de la première région à la fin de la dernière, blancs silencieux compris (TRIM), ou les régions l'une
  après l'autre, sans les blancs (MERGE) -- et sélectionner une région n'y change rien. Loop activé, un **double-clic** sur une région
  boucle aussitôt cette seule région ; un clic sur une région revient au résultat entier. Un double-clic ne supprime jamais de région.
  Appuyez sur Play pour arrêter. La boucle suit les bords d'une région pendant que vous les faites glisser ; Loop ne sert qu'à l'écoute :
  l'option n'est pas enregistrée et ne modifie jamais le fichier.

La waveform apparaît après la première exécution : avant, le node n'a aucun audio à afficher.
Le lecteur n'est qu'un affichage : il n'est pas enregistré dans le workflow, et une exécution qui échoue le vide.

## Régions {#regions}

Les régions fonctionnent comme sur Load Audio, sur l'audio que le node a reçu :

- **Faites glisser** sur la waveform pour tracer une région ; tracez-en autant que vous voulez. Faites glisser une région pour la
  déplacer, et ses bords pour la redimensionner. Les régions ne se chevauchent jamais. Lecture arrêtée, un bord que vous approchez de la
  tête de lecture s'aimante sur elle.
- Un appui sur une région la sélectionne ; **Suppr** (Delete) ou **Retour arrière** (Backspace) supprime la région sélectionnée.
- **Start** / **End** (sous les boutons) : les bords de la région sélectionnée, affichés sous la forme **0:03.719** (minutes:secondes).
  Tapez **1:05.250** ou une valeur en secondes (**65.25**), puis **Entrée** (quitter le champ valide aussi) ; **Échap** rétablit la
  valeur. **↑** / **↓**, ou la molette sur le champ actif, font varier le chiffre situé après le curseur (1 s avant le point, puis 100,
  10 ou 1 ms). Une valeur qui dépasse une région voisine ou la fin s'y arrête (bordure ambre) ; un Start placé après son End, ou un End
  placé avant son Start, est refusé (bordure rouge). Les deux champs sont vides et grisés tant qu'aucune région n'est sélectionnée.
- **Reset** (la gomme) supprime toutes les régions, y compris celles qui se trouvent au-delà de la fin de cet audio, en une seule
  modification. Le mode et le choix Pause | Pass restent tels quels.
- Chaque modification peut être annulée (Ctrl+Z) puis rétablie, et elle est enregistrée avec le workflow.

**FULL | TRIM | MERGE** détermine ce que contiennent le fichier et la sortie `audio` :

- **FULL** : toute la durée, en silence hors des régions.
- **TRIM** : du début de la première région à la fin de la dernière ; les blancs entre les régions sont silencieux.
- **MERGE** : les régions mises bout à bout, sans les blancs.

Sans région, tout l'audio est enregistré, quel que soit le mode. Les régions découpent l'audio à sa propre fréquence d'échantillonnage,
avant le **Sample Rate** du fichier et son encodage : le fichier et la sortie `audio` contiennent les mêmes échantillons. La deuxième
ligne indique les régions et la durée qu'aura le fichier.

**Keep Regions** (à côté de Loop, enregistré avec le workflow) décide de ce qui se passe quand un autre audio arrive. Désactivé (par
défaut), les régions et la sélection sont effacées. Activé, elles restent aux mêmes temps : une région qui dépasse la nouvelle fin y est
coupée, et une région entièrement au-delà est écartée. La deuxième ligne le signale ; si aucune région ne tombe dans l'audio, l'exécution
s'arrête avec un message : faites un **Reset** ou tracez-en de nouvelles. Le même audio une nouvelle fois (une nouvelle exécution qui
donne le même son) ne change rien. L'exécution qui a apporté le nouvel audio a encore utilisé les régions qu'elle avait. La gomme
(**Reset**) désactive aussi Keep Regions.

## Pause et Pass {#pause-and-pass}

**Pause | Pass**, comme sur [Save Video](#doc/nodes/NexusTools_SaveVideo#pause-and-pass) (ses couleurs sont celles de Pause et de Pass dans NexusTools) :

- **Pass** (par défaut) : le fichier est enregistré aussitôt dans le dossier de sortie, et le workflow continue.
- **Pause** : le fichier est produit une seule fois, dans le dossier temporaire de ComfyUI, comme aperçu à écouter. Les nodes situés
  après Save Audio ne s'exécutent pas encore, et une notification vous signale que le node attend (réglage **Notifications** du node).
- **Save** apparaît tant qu'un aperçu attend, et l'enregistre dans le dossier de sortie avec le numéro de compteur suivant ; les nodes
  situés après Save Audio s'exécutent ensuite. Rien de ce qui précède Save Audio n'est réexécuté. Un aperçu n'est enregistré qu'une fois.

Tant que l'aperçu attend :

- **Les régions et le mode** peuvent changer : Save les prend tels qu'ils sont au moment où vous appuyez, toujours à partir de l'audio
  non découpé que l'exécution en pause a reçu.
- **Le nom de fichier** peut changer : Save prend prefix, delimiter, digits et filename tels qu'ils sont au moment où vous appuyez, avec
  les mêmes règles et le même compteur qu'une exécution. Une partie du nom reliée par un lien garde la valeur reçue par l'exécution en
  pause : le node auquel elle est reliée n'est pas réexécuté.
- **Format, Sample Rate et Audio Quality** restent ceux de l'exécution en pause : les modifier s'applique à l'exécution suivante.

Quand les régions et le mode donnent exactement les échantillons de l'aperçu (le nom a pu changer), Save place l'aperçu tel quel dans le
dossier de sortie : à l'octet près, sans nouvel encodage. Sinon, Save encode le fichier une seule fois, à partir de l'audio reçu, avec le
format, le Sample Rate et la qualité de l'exécution en pause. La sortie `audio` du node correspond à ce que contient le fichier
enregistré.

- Si Save est refusé (par exemple aucune région dans l'audio, ou un filename vide), l'aperçu continue d'attendre : corrigez, puis appuyez
  de nouveau sur Save.
- Pour changer l'audio lui-même, modifiez le workflow et relancez-le : le nouvel aperçu remplace celui qui attend.
- Un aperçu n'attend que tant que ComfyUI et la page restent ouverts : ComfyUI vide son dossier temporaire au redémarrage.
- Si un node situé après Save Audio a besoin de données venant d'avant lui, Save ne peut pas l'exécuter et le signale : relancez le
  workflow.
- Pause ne fonctionne que dans le workflow principal : un Save Audio en Pause à l'intérieur d'un subgraph est refusé au moment où le
  workflow est mis en file d'attente.

Pass et Save n'envoient jamais de notification.

## Réglages {#settings}

Le panneau ⚙ regroupe tous les réglages de ce node :

- **File name** : Filename, Delimiter, Digits.
- **Format** : Format, Sample Rate, Audio Quality (MP3 et Opus seulement).
- **Workflow** : Behavior, Pause ou Pass.
- **Waveform** : la couleur de la waveform, **Global** ou **Custom** ([Couleur de waveform](#waveform-color) ci-dessous).
- **Metadata** : **Embed Workflow** (activé par défaut) enregistre ce workflow dans chaque fichier sauvegardé (WAV, FLAC, MP3, Opus) :
  déposez le fichier sur ComfyUI pour rouvrir le workflow (si un loader NexusTools est choisi pour l'audio dans Drag & Drop, maintenez
  Ctrl pendant le dépôt ; Workflow > Open l'ouvre aussi). Un aperçu ne le contient jamais : son Save y intègre le workflow tel qu'il est
  au moment du clic. Désactivé : aucun workflow dans le fichier. Un fichier WAV qui ne peut pas contenir le workflow (au-delà de 4 Go,
  par exemple) n'est pas enregistré : l'exécution s'arrête et vous demande de désactiver Embed Workflow.
- **Notifications** : Global (les réglages NexusTools) ou Custom, les réglages propres à ce node : **Beep** (avec son son) ou
  **Beep Visual** (avec son effet et sa couleur), un seul à la fois, ou aucun.

**Save** les applique à ce node. **Save as default** en fait aussi les valeurs de départ de chaque nouveau Save Audio -- couleur de
waveform comprise (Global, ou la couleur Custom), sans changer la Waveform Color partagée -- sauf le préfixe, qui n'est pas dans le
panneau, et les notifications, qu'un nouveau node reprend de Global. **Reset** affiche vos valeurs par défaut enregistrées (couleur
comprise) jusqu'à ce que vous enregistriez. **Factory reset** remet aussitôt la Waveform Color partagée à `#6FB3FF` (enregistrée, pour
tous les nodes en Global) et remet ce node en Global (enregistré : **×** ne l'annule pas), puis affiche les autres valeurs d'usine (Pass,
WAV, Source) jusqu'à ce que vous enregistriez. Le panneau ne touche jamais aux régions.

![Le panneau Save Audio Settings : File name, Format, Workflow, Waveform et Notifications](asset/help/nodes/nexustools_save_audio_02_settings.webp)

### Couleur de waveform {#waveform-color}

La ligne Waveform du panneau ⚙ affiche **Global** ou **Custom**, puis la pastille de couleur :

- **Global** : le node dessine dans la Waveform Color partagée (*Settings > NexusTools > Load Audio > Waveform Color*). Sa valeur
  d'usine est `#6FB3FF`, mais vous avez pu la changer à cet endroit. Un changement de la couleur partagée s'applique aussitôt à tous les
  nodes en Global.
- **Custom** : le node a sa propre couleur. Cliquez sur la pastille : le sélecteur de couleur s'ouvre aussitôt, et choisir une autre
  couleur en fait la couleur propre de ce node -- rien à activer au préalable. Ouvrir puis fermer le sélecteur sans choisir d'autre
  couleur ne change rien. Un changement de la couleur partagée ne s'applique pas à un node en Custom.
- **Use global color** (affiché en Custom seulement) : retire la couleur propre de ce node ; la waveform reprend aussitôt la couleur
  partagée. La couleur partagée elle-même n'est pas modifiée.

La waveform prend la couleur pendant que vous la choisissez. Elle n'est conservée que par **Save** (ou **Save as default**) ; fermer le
panneau avec **×** rend au node la couleur qu'il avait. La couleur propre du node est enregistrée avec le workflow.
