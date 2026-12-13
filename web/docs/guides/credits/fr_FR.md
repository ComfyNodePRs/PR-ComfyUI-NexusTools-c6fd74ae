# Crédits et remerciements {#credits-acknowledgements}

NexusTools est réalisé par Nexus Fred et publié sous licence MIT. Cette page remercie les personnes, les outils et les projets qui
sont derrière lui, et dit ce que chacun a apporté. Ce sont des remerciements, pas un avis de licence : les licences du code tiers se
trouvent dans `THIRD_PARTY_NOTICES.md` et dans le dossier `LICENSES/`, tous deux à la racine du dossier NexusTools.

## Remerciements {#thanks}

- **Pixaroma** ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)) : pour l'inspiration apportée au projet,
  surtout dans la conception des interfaces et de la documentation ComfyUI.
- **Claude Code — Anthropic** : pour sa part dans le développement, l'implémentation, les tests et la validation de NexusTools.
- **ChatGPT / HAL — OpenAI** : pour son aide à la conception, à l'architecture, à la recherche technique, aux spécifications et à la
  documentation.
- **Codex Desktop — OpenAI** : pour ses contributions ponctuelles à la recherche, aux expérimentations et aux prototypes : les audits
  de synchronisation et de fiabilité de Load Video, un audit du contenu de l'Aide, et le prototype de Speaker Context from Video (un
  node supprimé depuis).

## Code adapté de projets open source {#adapted-code}

Du code de ces projets est réutilisé ou adapté dans NexusTools, sous leurs licences respectives.

| Projet | Auteur | Licence | Utilisé pour |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | La fenêtre d'Aide : son cadre flottant, le déplacement et le redimensionnement, la mise en page et les styles, l'écran d'accueil, la recherche et les actions de page |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | L'architecture Mel-Band RoFormer de Load Separation Model |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | L'architecture Mel-Band RoFormer et son mécanisme d'attention |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | La conversion de voix CosyVoice3 du Voice Changer (flow, vocodeur HiFT) |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | La base flow-matching et le spectrogramme mel du Voice Changer |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | L'étage d'entrée log-Mel du tokenizer de parole du Voice Changer |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | L'embedding rotatif du modèle flow du Voice Changer |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | Le runtime de Nemotron-3 Diarization (modèle C) et son étage d'entrée log-Mel |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | Le modèle de diarisation Nemotron-3 et son extracteur de caractéristiques (modèle C) |

Le runtime Nemotron-3 conserve aussi les avis du code plus ancien dont NeMo lui-même est dérivé :
[patter](https://github.com/ryanleary/patter) (Ryan Leary) et [ESPnet](https://github.com/espnet/espnet) (Johns Hopkins
University).

## Sources d'inspiration {#inspiration}

Ces projets ont inspiré des fonctions de NexusTools par leurs idées, leur apparence ou leur comportement. Ils figurent ici comme
sources d'inspiration, pas comme code adapté.

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)** (pixaroma) : les commandes Pause / Pass, Regenerate et
  Continue (la même façon de travailler, avec un mécanisme interne différent), l'éditeur de nom de fichier de Save Video, et
  Load Video, dont les commandes, les valeurs par défaut et les règles de frames suivent le Load Video de Pixaroma.
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)** (Kosinkadink) : Save Video affiche sa
  valeur `fps` comme VideoHelperSuite affiche sa fréquence d'images, avec seulement les décimales utiles.

Drag & Drop peut aussi créer les loaders de ComfyUI-VideoHelperSuite et de ComfyUI-Pixaroma quand ils sont installés : c'est une
compatibilité avec ces packs, pas du code qui en est repris.

## Logiciels sur lesquels repose NexusTools {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)** (Comfy Org), l'application que NexusTools étend.
- **[PyTorch](https://github.com/pytorch/pytorch)**, **[torchaudio](https://github.com/pytorch/audio)**,
  **[NumPy](https://github.com/numpy/numpy)** et **[PyAV](https://github.com/PyAV-Org/PyAV)**, fournis avec ComfyUI.
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)** (k2-fsa, Apache-2.0), qui figure dans le `requirements.txt` de
  NexusTools, pour les modèles B et D.
- **[librosa](https://github.com/librosa/librosa)** et **[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**,
  qui figurent dans `requirements.txt`, pour Load Separation Model.
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)** (Microsoft, MIT), que vous installez vous-même, pour les modèles A et D
  et pour le Voice Changer.

## Modèles {#models}

NexusTools ne contient aucun poids de modèle. Les modèles qu'il peut utiliser sont l'œuvre de leurs auteurs : NVIDIA (SortFormer v2.1
et Nemotron-3 Diarization), [pyannote](https://github.com/pyannote/pyannote-audio) (segmentation 3.0, convertie en ONNX par le
projet sherpa-onnx), [3D-Speaker](https://github.com/modelscope/3D-Speaker) de ModelScope (ERes2Net Base), les auteurs de Mel-Band
RoFormer et [FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice) (Fun-CosyVoice3-0.5B-2512, utilisé par le Voice Changer). Leurs
sources et leurs licences figurent sur la page de chaque modèle et dans
[Téléchargement et installation des modèles](#doc/models/downloads).

Voir aussi : [Présentation de NexusTools](#doc/guides/overview), [Mentions de tiers](#doc/guides/third_party_notices).
