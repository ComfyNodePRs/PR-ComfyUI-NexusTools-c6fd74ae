# ERes2Net Fixed Centroids (modèle D) {#eres2net-fixed-centroids-model-d}

**Libellé :** `ERes2Net Fixed Centroids` · **Id stable :** `eres2net_fixed_centroid` · **Emplacement :** D

NexusTools ne télécharge et n'installe jamais rien. Le modèle D utilise **les deux mêmes fichiers que le modèle B** : si
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) est installé, les fichiers du
modèle D le sont aussi. Le [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) les détecte
automatiquement. Il a aussi besoin du paquet `onnxruntime` (voir [Runtime Python](#python-runtime)).

Le modèle D est **désactivé** par défaut : activez-le dans le loader pour l'utiliser (le loader désactive alors les autres modèles). Il
**exige un nombre de locuteurs explicite** (`num_speakers` de 1 à 4 sur le Speaker).

## Ce qu'il fait {#what-it-does}

Il repère la parole, construit une référence vocale par locuteur à partir des passages les plus longs où une seule personne parle,
puis attribue chaque instant de parole à la référence la plus proche. C'est une autre méthode que celle du modèle B, sur les mêmes
fichiers. Utilisez-le quand vous savez combien de personnes parlent.

- **num_speakers doit être renseigné (de 1 à 4).** Le comptage automatique des locuteurs (`num_speakers` à 0) n'est pas pris en
  charge : le node s'arrête sur une erreur qui le dit. 2 et 3 locuteurs sont les cas validés ; 4 est autorisé mais pas encore validé.
- Chaque locuteur doit avoir au moins un passage d'environ 1,25 s ou plus où il parle seul. Si l'enregistrement compte moins de
  passages de ce type que `num_speakers`, le node s'arrête sur une erreur : baissez `num_speakers`.
- **Pas de parole superposée :** chaque instant de parole va à un seul locuteur, jamais à deux pistes à la fois.

## Fichiers requis {#required-files}

Deux fichiers exactement, avec exactement ces chemins relatifs (les fichiers du modèle B) :

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Pour savoir où les placer et où les télécharger, voir
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base). Tout dossier déclaré pour le
type de modèle `diarization` convient.

## Runtime Python {#python-runtime}

Deux paquets, nécessaires tous les deux :

- `sherpa-onnx` version **1.13.8** (il figure dans le `requirements.txt` de NexusTools) ;
- `onnxruntime` (n'importe quel build), le paquet qu'utilise aussi le modèle A. Il ne figure pas dans `requirements.txt` : installez
  le build adapté à votre machine.

```
python -m pip install sherpa-onnx==1.13.8
```

(avec le Python qui exécute ComfyUI). NexusTools n'installe jamais de paquet à votre place.

## Statut affiché dans le loader {#status-shown-in-the-loader}

| Statut | Signification |
| --- | --- |
| ✓ Ready | Les deux fichiers sont trouvés et les deux paquets Python sont disponibles. |
| Missing model | Aucun des deux fichiers ne se trouve dans un dossier `diarization` déclaré. |
| Incomplete installation | L'un des deux fichiers manque. |
| Runtime dependency missing | Les deux fichiers sont là, mais `sherpa-onnx` ou `onnxruntime` n'est pas installé (l'erreur indique lequel). |
