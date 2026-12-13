# Téléchargement et installation des modèles {#model-downloads-installation}

Tous les fichiers de modèle que NexusTools peut utiliser, avec leur lien de téléchargement et leur emplacement. Téléchargez chaque
fichier vous-même, puis placez-le exactement à l'endroit indiqué par son arborescence, dans votre dossier ComfyUI : les nodes ne
téléchargent et n'installent jamais rien. Sous Windows, le [NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows) facultatif peut le faire pour vous.

Il ne vous faut que les modèles des nodes que vous utilisez : Mel-Band RoFormer et un modèle de diarisation pour
[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization), Fun-CosyVoice3 pour le
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Mel-Band RoFormer {#mel-band-roformer}

**Téléchargement :** [MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**Installation :**

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1 {#sortformer-v2-1}

**Téléchargement :** [diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**Installation :**

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base {#sherpa-pyannote-3-0-eres2net-base}

**Téléchargement :**

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**Installation :** extrayez l'archive `.tar.bz2` dans `diarization/` : elle crée le dossier
`sherpa-onnx-pyannote-segmentation-3-0/` et son `model.onnx`. Placez l'autre fichier `.onnx` à côté de ce dossier.

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization {#nemotron-3-diarization}

**Téléchargement :** [Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**Installation :**

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids {#eres2net-fixed-centroids}

**Téléchargement :** rien de plus. Ce modèle utilise les deux fichiers de
[Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base), installés comme indiqué dans cette section : installés
une seule fois, ils servent aux deux modèles.

## Fun-CosyVoice3-0.5B-2512 {#fun-cosyvoice3-0-5b-2512}

**Téléchargement :** les cinq fichiers (révision Hugging Face `29e01c4`, environ 2,4 Go ; les autres fichiers du modèle ne servent pas) : [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml), [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt), [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt), [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx), [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**Installation :**

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```

Gardez les cinq noms de fichiers ; `Fun-CosyVoice3-0.5B-2512` est le nom de dossier recommandé. Les étapes, les erreurs et le paquet `onnxruntime` dont il a besoin : [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader).

Le dossier peut aussi se trouver dans un dossier `cosyvoice` de `extra_model_paths.yaml` au lieu de `ComfyUI/models/`. Son nom vous appartient : `Fun-CosyVoice3-0.5B` ou `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` contiennent le même modèle quand ces cinq fichiers y sont, et une copie complète du dépôt (environ 9,7 Go) fonctionne aussi ; seuls ces cinq fichiers sont lus.

## NexusTools Setup & Model Manager (Windows) {#nexustools-setup-model-manager-windows}

Une fenêtre Windows facultative qui installe, vérifie et supprime ces modèles, vérifie et répare ONNX Runtime pour les GPU NVIDIA,
et restaure ses sauvegardes. Elle ne change rien sans votre confirmation. Tout ce qu'elle fait peut aussi se faire à la main,
comme indiqué plus haut. Sa fenêtre est en anglais : ses boutons sont cités ici tels qu'elle les affiche.

**Avant de commencer :** NexusTools et ses dépendances Python (`requirements.txt`) doivent déjà être installés. Le Setup ne les
installe pas, ni `torch` ni `torchaudio`.

**Pour le lancer :** fermez ComfyUI, puis double-cliquez sur `NexusTools-Setup.bat` dans le dossier `NexusTools-Setup` de
NexusTools (`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`), là où il se trouve : il n'y a rien à copier ni à
installer. Il agit sur l'installation ComfyUI qui le contient, quel que soit le dossier courant, et n'en cherche jamais une autre :
la version portable Windows (`python_embeded` à côté du dossier `ComfyUI`) ou une installation standard (`ComfyUI\venv` ou
`ComfyUI\.venv`). S'il ne trouve aucun de ces environnements Python, ou plusieurs, il explique pourquoi et ne devine pas. Il ne
demande aucun droit administrateur et ne modifie aucun réglage du système. ComfyUI Desktop n'est pas pris en charge : installez les
fichiers à la main, ce qui reste toujours possible.

| Section | Ce qu'elle montre et fait |
| --- | --- |
| **Overview** | L'état de l'installation, vérifié à l'ouverture de la fenêtre (lecture seule) : ComfyUI et Python, GPU et pilote, PyTorch / CUDA, ONNX Runtime, les modèles, les dossiers de modèles et les sauvegardes. **Run the diagnostics again** vérifie de nouveau. |
| **Models** | Les groupes de modèles : Mel-Band RoFormer, SortFormer v2.1 (A), Sherpa / ERes2Net Fixed Centroids (B / D, un seul groupe : ils partagent leurs fichiers), Nemotron-3 Diarization (C) et Fun-CosyVoice3. Chacun est *Installed*, *Missing* ou *Incomplete*, avec son emplacement et sa taille. Cochez des groupes, puis **Install selected** ou **Remove selected**. |
| **ONNX Runtime** | La [vérification et la réparation facultative](#onnx-runtime-check-windows) d'ONNX Runtime, et la protection dans ComfyUI-Manager. |
| **Paths** | Les dossiers de modèles que ComfyUI utilise pour `audio_separation`, `diarization` et `cosyvoice`, dans l'ordre où il les parcourt, et `extra_model_paths.yaml`. |
| **Backups** | Les sauvegardes d'ONNX Runtime, et **Restore…** pour une sauvegarde valide (voir [Sauvegarde et retour arrière](#backup-and-rollback)). |

**Show log** garde le détail de chaque vérification et de chaque changement, avec le chemin de chaque fichier ; **Copy all** le copie.

### Installer des modèles {#installing-models}

- Chaque fichier est comparé au fichier pris en charge par sa taille exacte et son SHA-256. Le `model.onnx` de segmentation de B
  et D n'a pas de somme de contrôle publiée : il est seulement signalé comme présent.
- Chaque fichier est téléchargé depuis les liens ci-dessus, figés sur une révision ou une version précise, sous le nom
  `<nom>.part`, vérifié, puis renommé. **Cancel** garde le `.part` : la prochaine installation le reprend.
- Un fichier valide n'est jamais téléchargé de nouveau. Un fichier invalide n'est jamais remplacé : déplacez-le ou supprimez-le
  d'abord vous-même. Les modèles existants ne sont jamais déplacés.
- Fun-CosyVoice3 est vérifié avec les règles du Voice Changer Model Loader lui-même : un autre nom de dossier (comme
  `FunAudioLLM--Fun-CosyVoice3-0.5B-2512`, ou une organisation `snapshots/<révision>/`) compte aussi. Les téléchargements vont
  dans `Fun-CosyVoice3-0.5B-2512`.

### Dossiers de modèles externes {#external-model-folders}

Les modèles peuvent se trouver hors de `ComfyUI\models\`, par exemple sur un autre disque. ComfyUI les trouve grâce à
`ComfyUI\extra_model_paths.yaml`, et les loaders NexusTools utilisent les dossiers `audio_separation`, `diarization` et
`cosyvoice` qui y sont déclarés, dans l'ordre de ComfyUI : d'abord les sections avec `is_default: true`, puis les autres dans
l'ordre du fichier, puis `ComfyUI\models\`. Le premier dossier qui contient un fichier est celui utilisé. Le Setup les vérifie
tous avant de proposer un téléchargement.

**Installation :**

- **Sans `extra_model_paths.yaml` :** les modèles vont directement dans `ComfyUI\models\…`, sans question. Aucun fichier n'est créé.
- **Avec `extra_model_paths.yaml` :** une seule fenêtre propose deux choix, chacun avec ses dossiers exacts : **Install in the
  external models directory** (le `base_path` de votre fichier, ou les dossiers qu'il déclare déjà) et **Install in the default
  ComfyUI models directory**. S'il y a plusieurs dossiers externes, chacun est proposé. Un choix inutilisable est grisé, avec la
  raison. Un fichier illisible arrête l'installation avec son erreur : les modèles ne partent jamais ailleurs en silence.
- **Choisir le dossier externe** déclare aussi ce que ComfyUI ne connaît pas encore, sans deuxième question : seulement les types
  de modèles dont les modèles choisis ont besoin. Les **Details** montrent d'abord les lignes exactes, par exemple :

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- Les déclarations existantes sont réutilisées et rien n'est ajouté deux fois. Les lignes vont dans une section `nexustools`
  (une nouvelle à la fin du fichier, ou celle que le Setup a créée auparavant) ; vos propres sections ne sont jamais modifiées.
  Seuls les dossiers des types de modèles nécessaires sont créés. Choisir le dossier par défaut laisse le fichier inchangé.
- Le fichier est d'abord sauvegardé dans `backup\NexusTools\configuration\<date-heure>\`. Le reste est conservé octet pour octet
  (commentaires, mise en forme, encodage, fins de ligne), le nouveau fichier est vérifié avant de remplacer l'ancien en une
  seule étape, et rien n'est écrit si le fichier a changé entre-temps.
- Redémarrez ensuite ComfyUI : il ne lit `extra_model_paths.yaml` qu'au démarrage (appuyer sur R ne suffit pas).

**Suppression :** la confirmation liste chaque fichier avec sa taille, puis ce qui arrive à chaque dossier externe :

- **Vide ensuite :** le dossier est supprimé, ainsi que sa ligne dans la section `nexustools` (et la section elle-même une fois vide).
- **D'autres fichiers restent**, ou **d'autres modèles NexusTools** : seuls les fichiers choisis sont supprimés ; le dossier et sa
  ligne sont conservés.
- Le dossier de base lui-même, les liens et jonctions, et les dossiers déclarés dans vos propres sections ne sont jamais
  supprimés. Un dossier n'est supprimé qu'une fois vide, jamais avec son contenu.

La suppression est définitive (pas de Corbeille). Les dossiers donnés sur la ligne de commande de ComfyUI
(`--extra-model-paths-config`, `--base-directory`) ne sont pas vus ; pour la version portable, le Setup prévient quand un script
de démarrage les utilise.

### Vérification d'ONNX Runtime (Windows) {#onnx-runtime-check-windows}

La section **ONNX Runtime** utilise le Python de votre ComfyUI et teste, avec un minuscule modèle intégré, si ONNX Runtime
fonctionne vraiment sur votre GPU NVIDIA. Elle ne se contente pas de lire la liste des fournisseurs : cette liste affiche CUDA même
quand ses fichiers ne peuvent pas se charger.

- Tout fonctionne, ou il n'y a pas de GPU NVIDIA : elle le dit. ONNX Runtime est laissé tel quel.
- Un problème est trouvé (ONNX Runtime absent, une version CPU seule, OpenVINO ou DirectML, plusieurs versions qui s'écrasent, ou
  une version pour une autre version de CUDA) : le Setup l'explique, liste les nodes personnalisés qui demandent une autre
  version, et propose **Repair ONNX Runtime** (ou **Install ONNX Runtime**).
- PyTorch ne se charge pas, ou aucune version testée n'existe pour votre version de CUDA : la vérification explique pourquoi et ne
  propose pas de réparation.

La réparation, seulement après votre confirmation :

1. Vous demande de fermer ComfyUI : elle attend tant qu'un programme utilise encore cet environnement Python, et vérifie de
   nouveau juste avant de supprimer ou d'installer quoi que ce soit. Un ComfyUI lancé par un autre utilisateur Windows ou en
   administrateur ne peut pas être vu : fermez-le vous-même.
2. Copie chaque fichier d'ONNX Runtime et ses informations de paquet dans `backup\NexusTools\onnxruntime\<date-heure>\`, vérifie
   chaque copie par rapport à l'original (SHA-256), et écrit `ROLLBACK.bat` et `manifest.json` à côté. Si la sauvegarde échoue,
   rien n'est changé.
3. Supprime toutes les versions d'ONNX Runtime, puis installe la version `onnxruntime-gpu` adaptée à la version CUDA de votre
   PyTorch (tableau ci-dessous) avec `--no-deps` : aucun autre paquet n'est installé, mis à jour ou supprimé.
4. Relance le test GPU. Si l'installation ou le test échoue, elle rétablit d'elle-même l'état précédent et le vérifie.

Pendant qu'elle modifie l'environnement Python, la réparation ne peut pas être annulée et la fenêtre ne peut pas être fermée.

| PyTorch | Version installée | Statut |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | testée |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | pas encore testée sur une machine CUDA 12 ; le test GPU et la restauration automatique s'appliquent quand même |
| autre | aucune : la réparation n'est pas proposée | |

La réparation télécharge environ 160 à 230 Mo depuis PyPI. Le paquet n'est pas figé par empreinte : pip fait confiance à son index.

### Sauvegarde et retour arrière {#backup-and-rollback}

Chaque réparation a son propre dossier de sauvegarde dans `backup\NexusTools\onnxruntime\`, dans le dossier d'installation : à
côté de `python_embeded` pour la version portable, dans le dossier `ComfyUI` pour une installation standard. Pour revenir à l'état
d'avant une réparation, fermez ComfyUI et utilisez **Restore…** dans la section **Backups** : elle supprime l'ONNX Runtime actuel,
remet les fichiers sauvegardés et vérifie chacun d'eux par rapport à `manifest.json`. Double-cliquer sur `ROLLBACK.bat` dans ce
dossier fait la même chose.

Une restauration est refusée, sans rien changer, quand ONNX Runtime a été modifié après la réparation (par exemple par un autre
installateur ou un node personnalisé), ou quand le dossier de sauvegarde a été copié ou déplacé vers un autre emplacement ou une
autre installation : elle annulerait alors plus que la réparation, ou agirait sur la mauvaise installation. Sans dossier de
sauvegarde utilisable, une réparation manuelle consiste à : fermer ComfyUI, lancer
`python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml`, puis
`python -m pip install --no-deps onnxruntime-gpu==<version du tableau>`, avec le Python qui fait tourner ComfyUI.

Les sauvegardes faites par l'ancien téléchargeur en console restent dans `ComfyUI\models\_nexustools_onnxruntime_backup\` : la
section **Backups** les affiche, et elles ne sont ni déplacées ni modifiées. Rien ne supprime les sauvegardes : supprimez les
dossiers dont vous n'avez plus besoin.

### Protection dans ComfyUI-Manager (facultatif) {#protection-in-comfyui-manager-optional}

Après une réparation réussie, le Setup peut ajouter `onnxruntime`, `onnxruntime-openvino` et `onnxruntime-directml` au fichier
`pip_blacklist.list` de ComfyUI-Manager, dans chaque dossier de Manager qu'il trouve, pour que Manager ne les réinstalle pas avec
un autre node personnalisé. Il montre d'abord les lignes ; les lignes existantes sont conservées, seules celles qui manquent sont
ajoutées. Ses limites :

- Seules les installations faites par ComfyUI-Manager (sa fenêtre et `cm-cli`) lisent ce fichier. Les commandes `pip` ou `uv`
  manuelles, le `install.py` d'un node personnalisé et les autres installateurs l'ignorent.
- La copie située dans le dossier des paquets Python (`comfyui_manager`) est supprimée quand ComfyUI-Manager est mis à jour ou
  réinstallé : rouvrez le Setup pour vérifier.
- Un node qui a besoin de l'accélération OpenVINO ou DirectML tourne alors sur le CPU.
- Pour l'annuler, supprimez ces lignes.

### Limites {#limits}

- Windows 10 (1803 ou plus récent) et 11, version portable ou installation standard. ComfyUI Desktop, Linux et macOS : installez
  les fichiers à la main.
- Une stratégie de groupe qui impose la stratégie d'exécution de PowerShell empêche la fenêtre de s'ouvrir.

---

Un dossier `diarization`, `audio_separation` ou `cosyvoice` déclaré dans `extra_model_paths.yaml` fonctionne aussi ; redémarrez
ComfyUI après avoir modifié ce fichier. Licences, paquets Python et dépannage : [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel),
[SortFormer v2.1](#doc/models/sortformer_v2_1), [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base),
[Nemotron-3 Diarization](#doc/models/nemotron3_diarization), [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).
