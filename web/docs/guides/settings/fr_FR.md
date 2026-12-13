# Réglages NexusTools {#nexustools-settings}

Les réglages globaux de NexusTools se trouvent dans les **Settings** de ComfyUI (l'engrenage en bas à gauche), section
**🛠️ NexusTools**. Ils appartiennent à votre profil utilisateur ComfyUI : ils ne sont jamais enregistrés dans un workflow, et ils
valent pour tous les workflows. Les réglages d'un node se trouvent, eux, dans le panneau ⚙ de ce node et sont enregistrés avec le
workflow : voir [Présentation de NexusTools](#doc/guides/overview#settings).

![La section NexusTools des Settings de ComfyUI : General, Appearance, Notifications, Load Audio, Audio, Drag & Drop, Canvas, Video Frame Extractor, Node Defaults et Factory Reset](asset/help/nexustools_settings_main.webp)

Chaque modification est enregistrée aussitôt. Sauf indication contraire ci-dessous, elle prend aussi effet aussitôt, sans recharger
la page ni redémarrer ComfyUI.

## General {#general}

| Réglage | Valeurs | Par défaut | Ce qu'il fait |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | La langue dans laquelle l'Aide s'ouvre. Une page pas encore traduite s'affiche en anglais. Il est pris en compte à la prochaine ouverture de la fenêtre d'Aide. Le menu de langue en bas de la fenêtre d'Aide change la langue aussitôt et met aussi à jour ce réglage. |

## Appearance {#appearance}

| Réglage | Par défaut | Ce qu'il fait |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | La couleur d'accent de l'interface commune de NexusTools : les boutons Save et les curseurs des panneaux de réglages des nodes, le ⚙ et le ? de la barre d'outils de sélection, les options sélectionnées de certains nodes. Les couleurs propres d'un node et ses boutons d'action gardent les leurs. |
| **NexusTools Node Header Color** | `0098fd` | La couleur de la barre de titre des nodes NexusTools. Une couleur donnée à un node lui-même est conservée. |
| **NexusTools Node Body Color** | `1c324d` | La couleur du corps des nodes NexusTools. Une couleur donnée à un node lui-même est conservée. |
| **Pause Color** | `e56c7b` | La couleur de **Pause** dans toutes les commandes Pause \| Pass de NexusTools. |
| **Pass Color** | `6a8a00` | La couleur de **Pass** dans toutes les commandes Pause \| Pass de NexusTools. |
| **Reset Colors to Factory Defaults…** | bouton **Reset…** | Après confirmation, remet les cinq couleurs ci-dessus à leur valeur par défaut, et rien d'autre. Une couleur donnée à un node lui-même est conservée. |

Chaque couleur ici, comme chaque pastille de couleur des panneaux ⚙ des nodes, ouvre le sélecteur de couleur de NexusTools :

- Faites glisser dans le carré pour régler la nuance, et sur la barre verticale pour régler la teinte. Les flèches du clavier fonctionnent aussi (Maj pour de plus grands pas).
- Tapez ou collez une valeur `#RRGGBB` dans le champ HEX : seule une valeur complète est appliquée. Le bouton de copie à côté copie la valeur.
- **Factory colors** : 48 couleurs toutes prêtes, un clic chacune.
- **My colors** : **+** enregistre la couleur actuelle. Cliquez sur une couleur enregistrée pour l'appliquer ; survolez-la puis cliquez sur son **×** pour la supprimer. My colors sont partagées par tous les nodes et tous les workflows, et conservées dans votre profil utilisateur ComfyUI.
- Le bouton de réinitialisation (↺) revient à la couleur par défaut propre à ce réglage ; sur un node réglé sur **Custom**, il revient à **Global**.
- **Échap** revient à la couleur d'ouverture du sélecteur. **×**, **Entrée** ou un clic à l'extérieur ferme le sélecteur et garde la couleur.

## Notifications {#notifications}

**Pause notifications** décide de la façon dont un node NexusTools qui s'arrête sur sa **Pause** attire votre attention : un son
(**Beep**) ou un signal visuel (**Beep Visual**). Un seul des deux peut être activé : en activer un désactive l'autre. Les deux sont
désactivés par défaut.

| Option | Valeurs | Par défaut |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound** (avec Beep) | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect** (avec Beep Visual) | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color** (effets de contour) | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message** (Center Alert) | un texte ; `{node}` est remplacé par le nom du node | `{node} is waiting for your input.` |

- **▶** fait écouter le son choisi. **Custom sound** demande un fichier WAV, MP3, FLAC ou OGG, conservé dans les données utilisateur
  de ComfyUI (`NexusTools/sounds/`) ; il est lu pendant 5 secondes au plus.
- Le panneau ⚙ d'un node peut suivre ces réglages (**Global**) ou avoir les siens (**Custom**).
- Une modification vaut à partir de la Pause suivante.

## Load Audio {#load-audio}

| Réglage | Valeurs | Par défaut | Ce qu'il fait |
| --- | --- | --- | --- |
| **Waveform Color** | une couleur | `6fb3ff` | La couleur de waveform de tous les nodes Load Audio, Preview Audio et Save Audio réglés sur **Global**. Le panneau ⚙ de chacun de ces nodes peut lui donner sa propre couleur à la place (**Custom**). |
| **Reset Waveform Color to Factory Default…** | bouton **Reset…** | | Après confirmation, remet **Waveform Color** à `6fb3ff`, et rien d'autre. Un node qui a reçu sa propre couleur la garde. |
| **Default Output Mode** | Standard, Advanced | Standard | Les sorties qu'affiche un **nouveau** [Load Audio](#doc/nodes/NexusTools_LoadAudio) : en Standard, `audio` et `filename` ; en Advanced, toutes les sorties. Les nodes existants gardent leur propre mode. |

## Audio {#audio}

| Réglage | Valeurs | Par défaut | Ce qu'il fait |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | La fréquence d'échantillonnage à laquelle travaille chaque [Mixer](#doc/nodes/NexusTools_Mixer), en lecture comme à l'exécution. Un audio à une autre fréquence est converti à son entrée dans le Mixer, et les sorties du Mixer sont à cette fréquence. 96 kHz demande plus de CPU et de mémoire. Une modification relance la lecture en direct du Mixer ; une exécution prend la valeur réglée au moment de sa mise en file d'attente. |

## Video Frame Extractor {#video-frame-extractor}

Pour les nodes [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor).

| Réglage | Valeurs | Par défaut | Ce qu'il fait |
| --- | --- | --- | --- |
| **Default Output Directory** | un dossier | `Output` | Le dossier où exporte un node dont la Destination est vide : `Output` (le dossier output de ComfyUI lui-même), un dossier à l'intérieur, comme `Output/Frames` ou simplement `Frames`, ou un chemin complet. ComfyUI n'accepte un chemin complet que depuis l'ordinateur sur lequel il tourne. Chaque export y crée son propre dossier numéroté. Une Destination réglée sur un node n'est jamais modifiée. |

Les couleurs de ses aperçus sont propres à chaque node, dans son panneau ⚙ (voir [Couleurs des aperçus](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors)).

## Regions Assembler {#regions-assembler}

Pour les nodes [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler), qui gardent sur le disque chaque clip H3 généré pour que
les Runs suivants puissent le réutiliser.

| Réglage | Valeurs | Par défaut | Ce qu'il fait |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | Combien de temps un **nouveau** Regions Assembler garde un clip généré après le dernier Run qui l'a utilisé. Les nodes existants gardent leur propre **Keep Cache**, réglé dans leur panneau ⚙. Un clip dont le délai est dépassé est supprimé au démarrage de ComfyUI. |
| **Custom Cache Retention (hours)** | de 1 à 8760 (un an) | 48 | Le nombre d'heures utilisé quand Default Cache Retention est sur **Custom…**. |

Le **Save as default** d'un Regions Assembler écrit aussi ces deux réglages.

## Drag & Drop {#drag-drop}

Ce qui est créé quand un fichier est déposé sur une zone vide du canvas. Un réglage par type de fichier : **Image**, **Video** et
**Audio**. Chacun est sur **Original behavior** par défaut : le dépôt habituel de ComfyUI (un fichier qui contient un workflow ouvre
ce workflow).

| Réglage | Valeurs |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- Quand un loader est choisi, chaque fichier déposé a son propre node (plusieurs images : un node par image), même un fichier qui
  contient un workflow. Maintenez **Ctrl** en déposant **un seul** fichier pour ouvrir son workflow à la place.
- Un loader qui n'est pas installé est remplacé par le loader de ComfyUI pour ce type de fichier. De même pour un loader VHS qui
  reçoit un fichier qu'il ne lit pas (VHS lit les vidéos MP4, WebM et MKV, et l'audio MP3, WAV et Ogg).
- Le réglage est relu à chaque dépôt.

## Canvas {#canvas}

| Réglage | Valeurs | Par défaut | Ce qu'il fait |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | Affiche le bouton [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) de NexusTools dans la barre d'outils de sélection de ComfyUI. Disabled masque le bouton. Les éléments déjà épinglés le restent, et le Pin / Unpin de ComfyUI lui-même (menu du clic droit) ne change pas. |

## Node Defaults {#node-defaults}

Les réglages de départ des nouveaux nodes NexusTools : ce qu'écrit **Save as default** dans le panneau ⚙ d'un node.

| Réglage | Bouton | Ce qu'il fait |
| --- | --- | --- |
| **Export node defaults** | **Export…** | Les enregistre dans un fichier JSON, `nexustools_node_defaults.json`, qu'une autre installation peut importer. |
| **Import node defaults** | **Import…** | Lit un tel fichier. Le fichier est d'abord vérifié en entier : un fichier invalide ne change rien. Seuls les nouveaux nodes utilisent les valeurs importées. |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | Après confirmation, oublie toutes les valeurs par défaut de node enregistrées : les nouveaux nodes repartent des valeurs d'usine. |

Ces trois actions ne modifient jamais les nodes existants ni les workflows.

Le fichier contient aussi les réglages globaux qu'un **Save as default** peut écrire : **Waveform Color**, **Default Output Mode**,
**Default Output Directory** et les deux réglages de conservation du cache du Regions Assembler. Export les enregistre, Import règle
ceux que contient le fichier et aucun autre réglage, et Reset Node Defaults les laisse tels quels. Un fichier plus ancien qui ne les
contient pas s'importe comme avant.

## Factory Reset {#factory-reset}

**Reset ALL NexusTools Settings to Factory Defaults…** (bouton **Factory Reset**) demande une confirmation, puis :

- remet **tous** les réglages NexusTools de cette page à leur valeur par défaut : General, Appearance, Notifications (nom du son
  personnalisé compris), Load Audio, Audio, Video Frame Extractor, Regions Assembler, Drag & Drop et Canvas ;
- oublie toutes les valeurs par défaut de node enregistrées, comme **Reset Node Defaults**.

Il ne modifie ni vos workflows, ni les réglages des nodes existants, ni les fichiers sonores, ni les presets FX, ni les pages que vous
avez marquées d'une étoile (★) dans l'Aide. Un message confirme la réinitialisation, ou indique ce qui n'a pas pu être réinitialisé.
