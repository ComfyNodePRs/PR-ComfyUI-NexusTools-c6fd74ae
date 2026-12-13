# SortFormer v2.1 (modèle A) {#sortformer-v2-1-model-a}

**Libellé :** `SortFormer v2.1` · **Id stable :** `sortformer_v2_1` · **Emplacement :** A

NexusTools ne télécharge et n'installe jamais rien. Vous placez le fichier vous-même ; le
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) le détecte ensuite automatiquement.

## Ce qu'il fait {#what-it-does}

Le modèle A est le SortFormer en streaming de NVIDIA, un modèle entraîné à distinguer jusqu'à quatre locuteurs. C'est le modèle
activé sur un nouveau loader.

- Il repère les moments où deux personnes parlent en même temps : cette parole superposée est gardée dans les pistes des deux
  locuteurs.
- Avec `num_speakers` à 0 sur le Speaker, il trouve lui-même le nombre de locuteurs. De 1 à 4, il n'en garde que ce nombre, ceux
  qui parlent le plus ; il n'invente jamais un locuteur qu'il n'a pas entendu pour atteindre le compte.
- Il tourne sur le GPU avec un build `onnxruntime-gpu` qui fonctionne, sinon sur le CPU : voir [Où il s'exécute](#where-it-runs).

## Fichier requis {#required-file}

Un seul fichier, qui doit porter exactement ce nom :

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

Les autres fichiers SortFormer (par exemple `sortformer.onnx`, ou les exports `v2` / `v1`) ne sont **pas**
pris en charge et sont ignorés.

## Où le placer {#where-to-put-it}

Emplacement par défaut :

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

Tout dossier déclaré pour le type de modèle `diarization` dans `extra_model_paths.yaml` fonctionne aussi :

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

Avec cette entrée, le fichier va dans `/path/to/your/models/diarization/`. NexusTools cherche ce nom de fichier exact
dans chaque dossier `diarization` déclaré ; il ne parcourt jamais les dossiers et n'ouvre aucun autre fichier.

## Source / téléchargement {#source-download}

- **Page du modèle :** <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **Téléchargement :** <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>
  (la conversion ONNX communautaire présentée plus bas ; aucune connexion à un compte nécessaire)

NexusTools a besoin d'un fichier ONNX (un format de modèle portable) nommé exactement `diar_streaming_sortformer_4spk-v2.1.onnx`,
de **492 242 946 octets** : l'export avec lequel il a été testé. Ce fichier est une **conversion communautaire** du
modèle SortFormer en streaming de NVIDIA, pas une publication de NVIDIA. Le tableau ci-dessous dit ce qu'est chaque source :

| Type | Source | Remarques |
| --- | --- | --- |
| **Source officielle** (le modèle d'origine et sa licence) | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | Le `diar_streaming_sortformer_4spk-v2.1` de NVIDIA, publié sous la **NVIDIA Open Model License** (<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>). C'est de là que viennent le modèle et sa licence. Ses fichiers sont le checkpoint `.nemo` d'origine (`diar_streaming_sortformer_4spk-v2.1.nemo`), pas le fichier ONNX dont NexusTools a besoin : téléchargez celui-ci depuis l'une des sources suivantes. |
| **Conversion ONNX communautaire** (le fichier avec lequel NexusTools a été testé) | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | Non publiée par NVIDIA. Fournit un fichier nommé exactement `diar_streaming_sortformer_4spk-v2.1.onnx`, de 492 242 946 octets. |
| **Miroir** (tiers) | <https://huggingface.co/altunenes/modelsfolder> | Non publié par NVIDIA. Fournit lui aussi un fichier de même nom et de même taille. |

Téléchargez le fichier `.onnx` depuis l'onglet Files du dépôt. Une taille identique ne prouve pas que c'est le bon fichier :
à la première utilisation du modèle, NexusTools vérifie que ses entrées et ses sorties sont bien celles attendues, et signale
clairement un export incompatible. Lisez les conditions de licence de la source où vous téléchargez avant toute utilisation.

## Runtime Python {#python-runtime}

Le paquet Python `onnxruntime`, dans **un seul** build. ComfyUI ne l'inclut pas, et il ne figure pas dans le
`requirements.txt` de NexusTools : NexusTools ne l'installe donc pas pour vous.

- **GPU NVIDIA :** `onnxruntime-gpu`, compilé pour la même version majeure de CUDA que votre PyTorch (`1.32.0` pour CUDA 13 ;
  `1.26.0` pour CUDA 12, pas encore testé). Sous Windows, `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) le vérifie et le répare pour vous,
  avec une sauvegarde : voir [Vérification d'ONNX Runtime](#doc/models/downloads).
- **Autres machines :** `onnxruntime` (CPU), ou le build adapté à votre matériel.

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

(avec le Python qui exécute ComfyUI, ComfyUI fermé). N'installez jamais un second build à côté du premier : ils partagent un
même dossier et écrasent mutuellement leurs fichiers.

## Où il s'exécute {#where-it-runs}

Sur un GPU NVIDIA, NexusTools utilise le GPU automatiquement, et le CPU sinon ; il n'y a aucun réglage. La première des
`notes` du `segments_info` du Speaker indique où il a tourné : `sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)` ou
`... on CPU`. Quand un GPU NVIDIA est disponible mais que SortFormer a tourné sur le CPU, un avertissement suit avec la
cause, et le même avertissement est écrit dans la console de ComfyUI au chargement du modèle. Un autre avertissement apparaît
quand plusieurs builds d'ONNX Runtime sont installés.

Chaque exécution de SortFormer écrit aussi une ligne dans la console, même quand le modèle déjà chargé est réutilisé :

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA` (ou `CPU`) est le périphérique principal de la session ONNX Runtime du modèle. Cela ne signifie pas que chaque
opération y tourne : ONNX Runtime garde volontairement quelques petites opérations de forme et d'indexation sur le CPU, et
exécute le reste, calcul lourd compris, sur le GPU.

## Statut affiché dans le loader {#status-shown-in-the-loader}

| Statut | Signification |
| --- | --- |
| ✓ Ready | Le fichier est trouvé et `onnxruntime` est disponible. |
| Missing model | Le fichier ne se trouve dans aucun dossier `diarization` déclaré. |
| Runtime dependency missing | Le fichier est là, mais le paquet `onnxruntime` n'est pas installé. |

## Dépannage {#troubleshooting}

- **Toujours « Missing model » après avoir copié le fichier :** vérifiez le nom exact (majuscules et minuscules comptent sous
  Linux/macOS) et que le fichier se trouve directement dans le dossier `diarization`, pas dans un sous-dossier. Cliquez sur
  **Refresh** sur le loader (ou revenez à l'onglet ComfyUI) pour relancer la vérification.
- **Statut Ready, mais l'exécution signale une erreur sur les entrées ou les sorties du modèle :** le fichier n'est pas l'export
  SortFormer v2.1 en streaming. Utilisez le fichier de la source indiquée plus haut.
- **`ran on CPU` avec un GPU NVIDIA :** l'avertissement dans `notes` dit pourquoi. *No CUDA support* : un build CPU, OpenVINO
  ou DirectML est installé. *CUDA provider could not start* : le build `onnxruntime-gpu` vise une autre version de CUDA que
  celle de PyTorch. Sous Windows, lancez `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) pour le vérifier et le réparer.
- **Il tournait sur le GPU, puis sur le CPU après l'installation d'un custom node :** ce node a installé un autre build
  d'ONNX Runtime par-dessus le vôtre. Réparez-le comme ci-dessus ; la blacklist de ComfyUI-Manager peut l'éviter la prochaine
  fois (voir [Téléchargement et installation des modèles](#doc/models/downloads)).
- **L'entrée `diarization` de `extra_model_paths.yaml` reste sans effet :** redémarrez ComfyUI après avoir modifié ce fichier.
