# Sherpa - Pyannote 3.0 + ERes2Net Base (modèle B) {#sherpa-pyannote-3-0-eres2net-base-model-b}

**Libellé :** `Sherpa - Pyannote 3.0 + ERes2Net Base` · **Id stable :** `sherpa_pyannote_3_0_eres2net_base` · **Emplacement :** B

NexusTools ne télécharge et n'installe jamais rien. Vous placez les fichiers vous-même ; le
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) les détecte ensuite automatiquement.

## Ce qu'il fait {#what-it-does}

Le modèle B associe deux modèles, exécutés par le paquet sherpa-onnx. Le modèle de segmentation pyannote repère où se trouve la
parole et où le locuteur change. Le modèle ERes2Net Base transforme chaque passage de parole en empreinte vocale (un embedding), et
les passages aux empreintes proches sont regroupés sous un même locuteur.

- Avec `num_speakers` à 0 sur le Speaker, il décide lui-même du nombre de locuteurs. De 1 à 4, il forme toujours exactement ce
  nombre de groupes, quitte à couper un vrai locuteur en deux : n'indiquez le nombre que si vous en êtes sûr.
- Quand il trouve plus de quatre locuteurs, il garde les quatre qui parlent le plus longtemps.
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (modèle D) utilise les deux mêmes fichiers d'une autre façon.

## Fichiers requis {#required-files}

Deux fichiers exactement, avec exactement ces chemins relatifs :

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Seul le `model.onnx` en pleine précision est utilisé. `model.int8.onnx`, le modèle ERes2NetV2, les modèles
Community-1 et tout autre fichier ne sont **pas** pris en charge et sont ignorés.

## Où les placer {#where-to-put-them}

Emplacement par défaut :

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Tout dossier déclaré pour le type de modèle `diarization` dans `extra_model_paths.yaml` fonctionne aussi :

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusTools cherche chaque chemin relatif exact dans chaque dossier `diarization` déclaré. Les deux fichiers peuvent même se
trouver dans des dossiers déclarés différents, du moment que chacun garde son chemin relatif.

## Source / téléchargement {#source-download}

Les deux fichiers sont publiés dans les releases GitHub du projet sherpa-onnx : la **source de publication du projet**.
Le projet sherpa-onnx a converti et empaqueté les modèles pour son propre runtime. Ce ne sont pas les canaux de publication des
auteurs d'origine des modèles, et aucun des deux fichiers ne vient d'un miroir.

### 1. Modèle de segmentation {#1-segmentation-model}

**Source de publication du projet** (sherpa-onnx). Téléchargez et extrayez cette archive de façon que le dossier
`sherpa-onnx-pyannote-segmentation-3-0/` (qui contient `model.onnx`) se retrouve dans votre
dossier `diarization` :

- **Téléchargement :** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>
  (une archive `.tar.bz2` de 6 958 444 octets)

Ce sont les poids pyannote `segmentation-3.0` convertis en ONNX (un format de modèle portable). Le fichier `LICENSE` de l'archive
est la licence MIT (Copyright (c) 2022 CNRS).

**Page du modèle** (les poids d'origine) : <https://huggingface.co/pyannote/segmentation-3.0>. Cette page Hugging Face est à accès
restreint (gated) : elle vous demande de vous connecter et d'accepter ses conditions. L'archive sherpa-onnx ci-dessus n'exige ni l'un
ni l'autre, et elle contient le fichier qu'utilise NexusTools ; le dépôt d'origine, non.

### 2. Modèle d'embedding de locuteur {#2-speaker-embedding-model}

**Source de publication du projet** (sherpa-onnx). Téléchargez ce fichier unique dans votre dossier `diarization`
(le tag de la release s'écrit vraiment `speaker-recongition-models`) :

- **Téléchargement :** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>
  (39 593 761 octets)

**Page du modèle** (les auteurs du modèle) : le projet 3D-Speaker
(<https://github.com/modelscope/3D-Speaker>, Apache-2.0 pour le code) ; consultez les conditions de ce projet pour les poids du
modèle.

### Licences {#licences}

Le projet sherpa-onnx lui-même est sous licence Apache-2.0 (<https://github.com/k2-fsa/sherpa-onnx>).
Lisez les conditions de licence de la source où vous téléchargez avant toute utilisation.

## Runtime Python {#python-runtime}

Le paquet Python `sherpa-onnx`, version **1.13.8**. Il figure dans le `requirements.txt` de NexusTools : installer les dépendances
de NexusTools l'installe donc ; NexusTools ne l'installe jamais à votre insu. Pour l'installer à la main :

```
python -m pip install sherpa-onnx==1.13.8
```

(avec le Python qui exécute ComfyUI).

## Statut affiché dans le loader {#status-shown-in-the-loader}

| Statut | Signification |
| --- | --- |
| ✓ Ready | Les deux fichiers sont trouvés et le paquet `sherpa-onnx` est disponible. |
| Missing model | Aucun des deux fichiers ne se trouve dans un dossier `diarization` déclaré. |
| Incomplete installation | L'un des deux fichiers manque. |
| Runtime dependency missing | Les deux fichiers sont là, mais le paquet `sherpa-onnx` n'est pas installé. |

## Dépannage {#troubleshooting}

- **« Incomplete installation » :** le modèle de segmentation doit se trouver dans son propre dossier
  `sherpa-onnx-pyannote-segmentation-3-0/` (l'extraction de l'archive le crée), alors que le fichier ERes2Net
  se place directement dans le dossier `diarization`.
- **Toujours « Missing model » après la copie :** vérifiez les noms exacts (majuscules et minuscules comptent sous Linux/macOS),
  puis cliquez sur **Refresh** sur le loader (ou revenez à l'onglet ComfyUI) pour relancer la vérification. Après avoir modifié
  `extra_model_paths.yaml`, redémarrez ComfyUI.
- **« Runtime dependency missing » alors que vous avez installé le paquet :** il a été installé dans un autre Python
  que celui qui exécute ComfyUI. Installez-le avec le Python de ComfyUI.
