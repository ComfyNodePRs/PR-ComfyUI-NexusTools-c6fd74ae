# Voice Changer Model Loader - NexusTools {#voice-changer-model-loader-nexustools}

Charge le modèle de conversion de voix (Fun-CosyVoice3-0.5B-2512) utilisé par [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

Reliez sa sortie `voice_changer_model` à l'entrée `voice_changer_model` du Voice Changer. Installez le modèle une fois, à la main, dans un dossier de modèles `cosyvoice` (étapes ci-dessous) : NexusTools ne le télécharge jamais.

| Entrée / sortie | Ce que c'est |
| --- | --- |
| `model_name` | Le dossier du modèle, choisi parmi les dossiers que contiennent vos dossiers de modèles `cosyvoice`. Affiche `(no model found)` s'il n'y en a aucun. Un avertissement s'affiche dessous quand le modèle choisi ne peut pas être chargé (voir [Erreurs](#errors)). |
| `voice_changer_model` | Le modèle chargé, pour le Voice Changer uniquement. |

![Voice Changer Model Loader avec le modèle Fun-CosyVoice3-0.5B-2512](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## Modèle pris en charge {#supported-model}

Un seul modèle est pris en charge : **Fun-CosyVoice3-0.5B-2512** de FunAudioLLM, révision Hugging Face
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`. Le node utilise cinq de ses fichiers et vérifie la taille exacte et la somme de contrôle
(SHA-256) de chacun avant toute conversion ; rien d'autre de ce dépôt n'est nécessaire.

| Fichier | Taille (octets) | Téléchargement direct |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Page du modèle : <https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512> (sans connexion).

Le modèle est identifié par ce dépôt, `FunAudioLLM/Fun-CosyVoice3-0.5B-2512`, jamais par le nom de son dossier sur votre disque :
`Fun-CosyVoice3-0.5B`, `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` et `Fun-CosyVoice3-0.5B-2512` sont le même modèle quand ils contiennent
ces cinq fichiers. Une copie complète du dépôt (environ 9,7 Go, avec les parties de synthèse vocale) fonctionne aussi ; le node ne lit
que ces cinq fichiers.

## Installation pas à pas {#install-it-step-by-step}

NexusTools ne télécharge jamais de modèle : vous téléchargez les cinq fichiers une fois, à la main.

**Étape 1 -- créez le dossier de destination** `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/` : dans votre dossier ComfyUI, ouvrez
`models`, créez `cosyvoice` s'il n'existe pas, puis créez `Fun-CosyVoice3-0.5B-2512` dedans. Une fois le modèle installé, il se
présente exactement ainsi :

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

C'est le dossier d'un ComfyUI portable ; si votre `extra_model_paths.yaml` déclare un dossier `cosyvoice`, vous pouvez créer
`Fun-CosyVoice3-0.5B-2512` là à la place (voir plus bas).

**Étape 2 -- téléchargez** les cinq fichiers avec les liens directs du tableau ci-dessus (environ 2,4 Go en tout). Les autres fichiers
de la page du modèle (`llm.pt`, `llm.rl.pt`, `flow.decoder.estimator.fp32.onnx`, ...) ne servent pas : ignorez-les.

**Étape 3 -- déplacez les cinq fichiers dans le dossier** de l'étape 1, directement dedans, sans les renommer (un navigateur peut
ajouter ` (1)` à un fichier téléchargé deux fois : retirez-le).

**Étape 4 -- sélectionnez le modèle** : appuyez sur **R** (ou rechargez la page), puis choisissez `Fun-CosyVoice3-0.5B-2512` dans le
`model_name` du Loader.

**Étape 5 -- vérifiez** : la première exécution contrôle les cinq fichiers (taille et somme de contrôle : quelques secondes), puis charge
le modèle. Un fichier manquant, ou portant un autre nom, arrête le node avec **is incomplete ... (missing: [...])**, qui le nomme :
téléchargez-le à nouveau (étape 2) ou rendez-lui son nom exact (étape 3). Un fichier d'une autre version, ou un téléchargement
interrompu, l'arrête avec **has an unexpected size** : téléchargez à nouveau ce fichier.

À respecter exactement :

- **Les cinq noms de fichiers** : ne les renommez jamais. Le node les trouve par ces noms.
- **Le nom du dossier** `Fun-CosyVoice3-0.5B-2512` est celui recommandé ; un autre nom fonctionne aussi : c'est ce qu'affiche
  `model_name` et ce qu'enregistre un workflow. Un dossier que vous avez déjà, comme `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` avec les
  fichiers dans `snapshots/<revision>/` ou `snapshots/master/`, fonctionne tel quel : les cinq fichiers peuvent se trouver dans un
  sous-dossier du dossier du modèle. Ce doivent être de vrais fichiers : un cache Hugging Face dont le snapshot ne contient que des
  liens vers `blobs/` (Linux, macOS) n'est pas lu -- copiez les cinq fichiers dans un dossier à eux.
- **Un workflow venu d'une autre machine** porte le nom du dossier de cette machine : si le vôtre a un autre nom, le Loader affiche
  *Model '...' is not available*. Choisissez votre dossier dans `model_name` et enregistrez le workflow ; NexusTools ne remplace jamais
  le nom de lui-même.
- **Un modèle par dossier** : un dossier de modèle contenant deux copies complètes des cinq fichiers est refusé (ambigu).

Un dossier `cosyvoice` déclaré dans `extra_model_paths.yaml` fonctionne de la même façon (redémarrez ComfyUI après avoir modifié ce
fichier). Voir aussi [Téléchargement et installation des modèles](#doc/models/downloads).

Tous les dossiers `cosyvoice` déclarés sont parcourus, `ComfyUI/models/cosyvoice/` compris, et `model_name` liste les dossiers de
modèles de chacun : aucun dossier partagé n'est exigé.

## Paquets Python {#python-packages}

Deux petites parties du modèle (le tokenizer de parole et l'empreinte vocale du locuteur, ou embedding) tournent sur le CPU avec le
paquet Python `onnxruntime`. Ce paquet est volontairement absent du `requirements.txt` de NexusTools, car il existe en plusieurs
versions qu'on ne peut pas installer ensemble : installez celle qui convient à votre machine, dans le Python qui exécute ComfyUI. Sans lui, NexusTools se charge quand même ; seul ce node échoue quand
il s'exécute, en nommant le paquet manquant.

## Erreurs {#errors}

Le Loader affiche lui-même ces problèmes, en orange sous `model_name`, à l'ouverture du workflow ou quand le modèle change (un workflow
ouvert les montre aussi une fois en notification). Une exécution qui a besoin du Loader s'arrête dessus avant que rien ne tourne, avec
le même texte ; un Loader qu'une Pause laisse hors de l'exécution n'est vérifié que lorsqu'il s'exécute.

- **No CosyVoice3 model found in the 'cosyvoice' model folders** : aucun des dossiers que ComfyUI déclare pour `cosyvoice` (le message
  les liste) ne contient de dossier de modèle. Suivez les étapes 1 à 4 ci-dessus dans l'un d'eux.
- **Model '...' is not available** : le workflow nomme un dossier de modèle qui n'est pas installé ici (enregistré sur une autre
  machine, renommé ou supprimé). Choisissez un modèle installé dans `model_name` (le message les liste), ou installez celui qui manque,
  puis enregistrez le workflow.
- **is incomplete ... (missing: [...])** : le dossier du modèle ne contient pas les cinq fichiers ; le message liste ceux qui manquent.
  Téléchargez-les (étape 2) et placez-les avec les autres (étape 3).
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file** : un fichier vient d'une autre version, a
  été renommé depuis un autre fichier, ou son téléchargement a été interrompu. Téléchargez à nouveau ce fichier avec son lien ci-dessus.
- **is ambiguous** : deux sous-dossiers du dossier du modèle contiennent chacun les cinq fichiers (gardez-en un), ou un dossier de
  modèle de ce nom existe dans plusieurs dossiers de modèles `cosyvoice` (gardez-en un, ou renommez-en un).
- **needs the Python package 'onnxruntime'** : voir [Paquets Python](#python-packages).

Le modèle suit la gestion mémoire habituelle de ComfyUI : il passe sur le périphérique de calcul de ComfyUI quand le Voice Changer
convertit, et il est déchargé comme tout autre modèle.
