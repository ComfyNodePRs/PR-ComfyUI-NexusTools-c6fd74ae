# Load Separation Model - NexusTools {#load-separation-model-nexustools}

Charge le modèle qui sépare les voix de la musique et des autres sons, pour [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization).

Reliez sa sortie `separation_model` à l'entrée `separation_model` du Speaker. Le Speaker s'en sert toujours en premier, pour séparer son audio en `vocals` (les voix seules) et `non_vocals` (tout le reste), en Manual Selection aussi. Les pistes des locuteurs sont ensuite découpées dans `vocals` : plus la séparation est propre, plus les pistes des locuteurs le sont.

| Entrée / sortie | Ce que c'est |
| --- | --- |
| `model_name` | Le fichier de checkpoint, choisi dans le dossier de modèles `audio_separation`. |
| `separation_model` | Le modèle chargé, réservé à Speaker Diarization. |

![Load Separation Model avec MelBandRoformer_fp16.safetensors choisi et sa sortie separation_model](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## Modèle attendu {#expected-model}

Un checkpoint **Mel-Band RoFormer** d'extraction des voix, de même architecture que le modèle publié *MelBandRoFormer fp16* : un seul
stem (les voix), stéréo, 44,1 kHz. Utilisez le fichier `.safetensors` indiqué dans [Source / téléchargement](#source-download). Tout
autre checkpoint, même un autre RoFormer, est refusé au chargement, avec le nombre de poids qui ne correspondent pas.

Le modèle est chargé par NexusTools lui-même ; le custom node ComfyUI-MelBandRoFormer n'est ni nécessaire ni utilisé.

## Paquets Python {#python-packages}

Mel-Band RoFormer a besoin de deux paquets Python que ComfyUI ne fournit pas : `librosa` et `rotary-embedding-torch`. Ils figurent
dans le `requirements.txt` de NexusTools : installer les dépendances de NexusTools les installe donc ; NexusTools ne les installe
jamais à votre insu. Pour les installer à la main :

```
python -m pip install librosa rotary-embedding-torch
```

(avec le Python qui exécute ComfyUI). Seul ce modèle en a besoin : les autres nodes NexusTools et les modèles de diarisation n'en
dépendent pas. S'il en manque un, NexusTools se charge quand même ; seul ce node échoue au moment de s'exécuter, avec une erreur qui
nomme le paquet manquant.

## Où le placer {#where-to-put-it}

NexusTools ne télécharge jamais de modèle : téléchargez le checkpoint vous-même et placez-le dans

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

ou dans tout dossier déclaré comme `audio_separation` dans `extra_model_paths.yaml`. Tous les fichiers de ces dossiers apparaissent
dans `model_name`. Après avoir ajouté un fichier, appuyez sur **R** (ou rechargez la page) pour que ComfyUI relise le dossier.

## Source / téléchargement {#source-download}

- **Page du modèle** (le modèle d'origine, licence MIT) : <https://huggingface.co/KimberleyJSN/melbandroformer>
- **Téléchargement :** <https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>
  (`MelBandRoformer_fp16.safetensors`, 456 479 072 octets ; aucune connexion à un compte nécessaire)

Le fichier téléchargé est une version `.safetensors` du modèle d'origine, publiée par Kijai : c'est le fichier avec lequel NexusTools a
été testé. Le dépôt d'origine contient à la place un fichier `MelBandRoformer.ckpt`. Voir aussi
[Téléchargement et installation des modèles](#doc/models/downloads).

## Erreurs {#errors}

- **no model selected** : le dossier est vide ou aucun fichier n'est choisi. Placez un checkpoint dans le dossier, puis choisissez-le.
- **checkpoint does not match the expected Mel-Band RoFormer architecture** : le fichier n'est pas le modèle attendu.
- **Mel-Band RoFormer needs the Python package '...'** : `librosa` ou `rotary-embedding-torch` n'est pas installé dans le Python
  qui exécute ComfyUI. Voir [Paquets Python](#python-packages).

## Mémoire {#memory}

Le modèle suit la gestion de la mémoire habituelle de ComfyUI : il passe sur le GPU (ou le périphérique de calcul de ComfyUI) quand le
Speaker s'exécute, et il en est déchargé comme n'importe quel autre modèle quand la mémoire vient à manquer.
