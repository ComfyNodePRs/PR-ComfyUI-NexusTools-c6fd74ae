# Diarization Models Loader - NexusTools {#diarization-models-loader-nexustools}

Choisissez le modèle de diarisation que [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) utilise pour distinguer les locuteurs (la diarisation consiste à déterminer qui parle, et à quel moment), et voyez d'un coup d'œil quels modèles sont installés. Reliez sa sortie `diarization_models` à l'entrée `diarization_models` du Speaker.

Il ne télécharge et n'installe jamais rien, et n'échoue jamais parce qu'un modèle manque : il affiche le statut de chaque modèle, et c'est le Speaker qui décide au moment de s'exécuter. Un workflow qui n'utilise que **Manual Selection** sur le Speaker n'a pas besoin de ce node.

![Diarization Models Loader avec ses quatre interrupteurs de modèle, SortFormer v2.1 activé, chacun Ready, et Refresh](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## Les modèles pris en charge {#the-supported-models}

| Emplacement | Modèle | Fichiers requis |
| --- | --- | --- |
| **A** (activé par défaut) | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx` et `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | les deux fichiers de B |

Le loader cherche ces chemins relatifs exacts dans chaque dossier de modèles déclaré pour `diarization` :
`ComfyUI/models/diarization/`, ou toute entrée `diarization:` de `extra_model_paths.yaml`. Aucun autre fichier n'est
jamais utilisé. La page [Téléchargement et installation des modèles](#doc/models/downloads) donne tous les liens de téléchargement.

## Interrupteurs {#switches}

Le node affiche un interrupteur et une ligne d'état par modèle, puis un bouton **Refresh**. **Un seul modèle au plus est activé** :
en activer un désactive les autres (une seule modification, qu'un seul Undo annule). Tous peuvent être désactivés. Un nouveau loader
démarre avec A activé.

Le modèle utilisé dépend uniquement des interrupteurs, jamais des modèles qui se trouvent être installés, et il n'y a **aucun repli
automatique** :

- C'est le modèle activé qui s'exécute. S'il n'est pas disponible (voir [Statut](#status) plus bas), l'exécution s'arrête sur une
  erreur ; aucun autre modèle n'est utilisé à sa place.
- Tous désactivés : une erreur, déclenchée là où les modèles sont nécessaires.
- Un workflow où plusieurs modèles sont encore activés (enregistré avant que les interrupteurs deviennent exclusifs) s'arrête aussi
  sur une erreur qui les nomme : n'en laissez qu'un seul activé.

## Statut {#status}

Sous chaque modèle, le loader affiche l'un de ces statuts :

- **✓ Ready** : les fichiers sont trouvés et les paquets Python sont disponibles.
- **Missing model** : aucun des fichiers du modèle n'a été trouvé.
- **Incomplete installation** : une partie seulement des fichiers du modèle a été trouvée.
- **Runtime dependency missing** : les fichiers sont là, mais un paquet Python dont le modèle a besoin n'est pas installé.

**Ready** signifie que les fichiers et le paquet sont présents, pas que le modèle utilise le GPU : pour SortFormer (A), les
notes du `segments_info` du Speaker indiquent s'il a tourné sur CUDA ou sur le CPU, et pourquoi ([SortFormer
v2.1](#doc/models/sortformer_v2_1)).

Pendant la vérification, la ligne affiche **Checking…** et le bouton **Refreshing…**. **Status unavailable** signifie que la
vérification elle-même a échoué : cliquez sur **Refresh** pour réessayer. Un modèle qui n'est pas prêt affiche aussi **Installation
instructions**, un lien vers la page de ce modèle dans cette Aide.

Le statut est lu sur le disque : un fichier que vous venez d'installer apparaît sans redémarrer ComfyUI. Il est
vérifié de nouveau à la création du node, au chargement d'un workflow, quand vous cliquez sur **Refresh**, quand vous revenez
à l'onglet ComfyUI et après chaque Run, réussi ou non. **Refresh** ne touche jamais à vos interrupteurs A / B / C / D et ne modifie
jamais votre workflow.

## Instructions d'installation {#installation-instructions}

Cliquez sur **Installation instructions**, à côté d'un statut, pour ouvrir cette Aide à la page du modèle : les
fichiers exacts, les dossiers, les sources de téléchargement et les paquets Python.

- Modèle A : [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modèle B : [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modèle C : [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modèle D : [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
