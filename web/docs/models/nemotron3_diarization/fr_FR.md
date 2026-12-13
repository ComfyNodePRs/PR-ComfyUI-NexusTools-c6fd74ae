# Nemotron-3 Diarization (modèle C) {#nemotron-3-diarization-model-c}

**Libellé :** `Nemotron-3 Diarization` · **Id stable :** `nemotron3_diarization` · **Emplacement :** C

NexusTools ne télécharge et n'installe jamais rien. Vous placez le fichier vous-même ; le
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) le détecte ensuite automatiquement.

Le modèle C est **désactivé** par défaut : activez-le dans le loader pour l'utiliser (le loader désactive alors les autres modèles).

## Ce qu'il fait {#what-it-does}

Le modèle C est le Nemotron-3 Diarization de NVIDIA, un modèle plus récent de la même famille que SortFormer (modèle A), exécuté par
NexusTools lui-même avec `torch`.

- Il repère les moments où deux personnes parlent en même temps : cette parole superposée est gardée dans les pistes des deux
  locuteurs.
- Avec `num_speakers` à 0 sur le Speaker, il trouve lui-même le nombre de locuteurs et en garde quatre au plus, ceux qui parlent le
  plus. De 1 à 4, il n'en garde que ce nombre ; il n'invente jamais un locuteur qu'il n'a pas entendu.
- Il tourne sur le GPU dans le cadre de la gestion de la mémoire habituelle de ComfyUI, et il est déchargé comme n'importe quel autre
  modèle quand la mémoire vient à manquer.

## Fichier requis {#required-file}

Un seul fichier, qui doit porter exactement ce nom :

```
Nemotron-3-Diarization.nemo
```

Les autres fichiers (par exemple une conversion `.gguf`) ne sont **pas** pris en charge et sont ignorés.

## Où le placer {#where-to-put-it}

Emplacement par défaut :

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

Tout dossier déclaré pour le type de modèle `diarization` dans `extra_model_paths.yaml` fonctionne aussi. NexusTools cherche ce nom
de fichier exact dans chaque dossier `diarization` déclaré ; il ne parcourt jamais les dossiers et n'ouvre aucun autre fichier.

## Source / téléchargement {#source-download}

- **Page du modèle :** <https://huggingface.co/nvidia/Nemotron-3-Diarization> (NVIDIA)
- **Téléchargement :** <https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>
  (198 676 480 octets ; aucune connexion à un compte nécessaire)

Le dépôt est la publication de NVIDIA elle-même, sous la licence **OpenMDW 1.1** indiquée sur sa fiche de modèle (model card). Il
contient aussi un fichier `model.safetensors` destiné à Hugging Face Transformers : NexusTools ne le lit pas, téléchargez donc le
fichier `.nemo`. Il existe aussi un dépôt `Nemotron-3-Diarization-preview` : c'est une version en accès anticipé, à accès restreint
(gated), pas le fichier que NexusTools prend en charge. Lisez les conditions de licence à la source avant toute utilisation.

## Runtime Python {#python-runtime}

Rien à installer : le modèle tourne avec `torch` et `torchaudio`, que ComfyUI inclut déjà. Il n'utilise ni NeMo ni
Transformers.

## Statut affiché dans le loader {#status-shown-in-the-loader}

| Statut | Signification |
| --- | --- |
| ✓ Ready | Le fichier est trouvé et `torchaudio` est disponible. |
| Missing model | Le fichier ne se trouve dans aucun dossier `diarization` déclaré. |
| Runtime dependency missing | Le fichier est là, mais le paquet `torchaudio` n'est pas disponible. |

## Dépannage {#troubleshooting}

- **Toujours « Missing model » après avoir copié le fichier :** vérifiez le nom exact (majuscules et minuscules comptent sous
  Linux/macOS) et que le fichier se trouve directement dans le dossier `diarization`, pas dans un sous-dossier. Cliquez sur
  **Refresh** sur le loader (ou revenez à l'onglet ComfyUI) pour relancer la vérification.
- **Statut Ready, mais l'exécution signale une erreur de checkpoint :** le fichier n'est pas le checkpoint de diarisation Nemotron-3
  que NexusTools prend en charge. À la première utilisation du modèle, NexusTools vérifie chacun des poids du fichier.
