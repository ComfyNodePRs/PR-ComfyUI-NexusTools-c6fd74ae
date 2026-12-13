<p align="center">
<a href="../README.md"><img src="../web/asset/help/flags/gb.svg" width="20" height="15" alt=""> English</a> &nbsp;·&nbsp;
<a href="README.de.md"><img src="../web/asset/help/flags/de.svg" width="20" height="15" alt=""> Deutsch</a> &nbsp;·&nbsp;
<a href="README.es.md"><img src="../web/asset/help/flags/es.svg" width="20" height="15" alt=""> Español</a> &nbsp;·&nbsp;
<img src="../web/asset/help/flags/fr.svg" width="20" height="15" alt=""> <strong>Français</strong> &nbsp;·&nbsp;
<a href="README.it.md"><img src="../web/asset/help/flags/it.svg" width="20" height="15" alt=""> Italiano</a> &nbsp;·&nbsp;
<a href="README.ja.md"><img src="../web/asset/help/flags/jp.svg" width="20" height="15" alt=""> 日本語</a> &nbsp;·&nbsp;
<a href="README.ko.md"><img src="../web/asset/help/flags/kr.svg" width="20" height="15" alt=""> 한국어</a> &nbsp;·&nbsp;
<a href="README.zh.md"><img src="../web/asset/help/flags/cn.svg" width="20" height="15" alt=""> 简体中文</a>
</p>

<div align="center">

<img src="../web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="Logo NexusTools">

# NexusTools

**Montage audio et vidéo, transformation vocale et diarisation pour ComfyUI**

Importez, écoutez, mixez et enregistrez vos contenus audio et vidéo, transformez les voix, régénérez des séquences vidéo avec MiniMax H3<br>
et isolez chaque locuteur sur une piste distincte. 23 nodes (API V3), avec une aide intégrée en huit langues.

<p>
<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="Licence : MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="Version 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="Dépôt GitHub"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Éditeur sur le Comfy Registry : nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="Chaîne YouTube"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 Nodes</a> &nbsp;·&nbsp;
<a href="#installation">📥 Installation</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ Setup et modèles</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ Réglages</a><br>
<a href="#models">📦 Modèles</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 Workflows</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 Aide</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 Historique des versions</a>
</p>

</div>

---

## À propos de NexusTools

NexusTools intègre directement à vos workflows ComfyUI des outils interactifs de montage audio et vidéo.

Destinée à la création de contenus par IA, à la production vidéo et à la postproduction audio, cette extension réunit le traitement audio et vidéo, la diarisation des locuteurs, la transformation vocale, le mixage multipiste, les effets audio et la régénération ciblée de séquences vidéo.

Bien au-delà de simples nodes de traitement, NexusTools propose des formes d'onde interactives, des timelines éditables, des fonctions de prévisualisation et des réglages dédiés. Vous maîtrisez ainsi plus finement vos médias sans quitter ComfyUI.

Développé avec l'API V3 de ComfyUI, NexusTools fonctionne en local et dispose d'une documentation intégrée en huit langues, avec moteur de recherche. Vous installez vous-même les modèles, manuellement ou à l'aide du Setup & Model Manager disponible sous Windows. Vous gardez ainsi la maîtrise de votre environnement.

---

## <a id="all-nodes-at-a-glance"></a>🧩 Tous les nodes en un coup d'œil

Les 23 nodes sont répartis en quatre catégories dans la bibliothèque. Cliquez sur une capture pour l'afficher en taille réelle ou sur le nom d'un node pour consulter sa documentation. Celle-ci est également accessible depuis l'[Aide NexusTools](#nexustools-help) intégrée à ComfyUI.

### Audio

| Capture d'écran | Node | Ce qu'il fait |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](../web/docs/nodes/NexusTools_LoadAudio/fr_FR.md) | Chargez un fichier audio ou le signal AUDIO d'un autre node, visualisez sa forme d'onde et écoutez-le. Délimitez les passages à conserver à l'aide des régions (FULL, TRIM ou MERGE), sans modifier ni rééchantillonner le signal audio. |
| <a href="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](../web/docs/nodes/NexusTools_PreviewAudio/fr_FR.md) | Écoutez le signal audio à n'importe quelle étape du workflow, avec sa forme d'onde et sa durée, sans avoir à enregistrer de fichier. Délimitez les passages à conserver ou suspendez l'exécution pour vérifier le résultat. |
| <a href="../web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](../web/docs/nodes/NexusTools_SaveAudio/fr_FR.md) | Exportez un signal mono ou stéréo au format WAV, FLAC, MP3 ou Opus, dans son intégralité ou en fonction des régions définies. Les fichiers sont numérotés automatiquement, sans jamais écraser un fichier existant. |
| <a href="../web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="../web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](../web/docs/nodes/NexusTools_Mixer/fr_FR.md) | Mixez jusqu'à dix pistes en stéréo, comme sur une véritable console : niveau, panoramique, mute et solo, régions, égaliseur graphique, chaînes d'effets, presets, indicateurs de niveau et fonction Pause. Écoutez le mixage en direct avant de lancer le workflow. |
| <a href="../web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](../web/docs/nodes/NexusTools_LoadPreset/fr_FR.md) | Importez un preset au format JSON dans le Mixer ou le Voice Changer, ou enregistrez leurs réglages actuels dans un fichier de preset. |
| <a href="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](../web/docs/nodes/NexusTools_FxLoader/fr_FR.md) | Composez une chaîne d'effets audio (compresseur, limiteur, atténuation des plosives, etc.) pour une piste ou le master du Mixer, ou pour une section du Voice Changer. |
| <a href="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](../web/docs/nodes/NexusTools_VUMeter/fr_FR.md) | Contrôlez en cours de lecture le niveau d'une piste du Mixer, d'une section du Voice Changer ou d'un master à l'aide d'un VU-mètre analogique classique. |
| <a href="../web/asset/help/nodes/voice_changer_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](../web/docs/nodes/NexusTools_VoiceChanger/fr_FR.md) | Donnez à une voix le timbre d'une autre. La conversion vise à préserver le texte prononcé, le rythme et les pauses de l'enregistrement d'origine. Le traitement s'effectue en local avec Fun-CosyVoice3 ; la qualité du résultat dépend des enregistrements utilisés. |
| <a href="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/fr_FR.md) | Chargez le modèle Fun-CosyVoice3-0.5B-2512 utilisé par Voice Changer. La taille et l'empreinte SHA-256 de ses cinq fichiers sont vérifiées avant utilisation. Si le chargement est impossible, le node en indique la raison. |

### Vidéo

| Capture d'écran | Node | Ce qu'il fait |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](../web/docs/nodes/NexusTools_LoadVideo/fr_FR.md) | Importez une vidéo, visionnez-la dans le node et transmettez l'image (VIDEO) et le son (AUDIO) au reste du workflow. Modifiez la cadence, la durée ou les dimensions, retournez l'image et délimitez les séquences à conserver ou à régénérer. |
| <a href="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](../web/docs/nodes/NexusTools_SaveVideo/fr_FR.md) | Exportez une séquence d'images ou une VIDEO accompagnée de sa piste audio en MP4 ou MKV (H.264 / H.265), avec lecture dans le node. Limitez l'export à certaines régions ou suspendez le workflow pour vérifier la vidéo avant son enregistrement. |
| <a href="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](../web/docs/nodes/NexusTools_VideoFrameExtractor/fr_FR.md) | Extrayez les images de la vidéo d'origine en PNG, à leur qualité d'origine : première image, dernière image, image à la position de lecture, intervalle ou totalité des images. L'extraction porte sur la vidéo entière ou sur ses régions. Le bouton Extract agit immédiatement, sans lancer le workflow. |
| <a href="../web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](../web/docs/nodes/NexusTools_VideoCompare/fr_FR.md) | Comparez deux vidéos dans un lecteur synchronisé : deux rendus, deux réglages ou deux prises. Transmettez ensuite l'intégralité de la vidéo retenue aux nodes suivants. |
| <a href="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](../web/docs/nodes/NexusTools_RegionsGenerator/fr_FR.md) (Beta) | Régénérez avec MiniMax H3 l'image et le son des séquences vidéo de votre choix. Respectez la durée d'origine d'une séquence ou remplacez-la par une séquence plus longue, pouvant dépasser la fin de la vidéo. |
| <a href="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](../web/docs/nodes/NexusTools_H3RegionReferences/fr_FR.md) | Préparez pour chaque région définie dans Regions Generator les données de conditionnement et le latent vide nécessaires à MiniMax H3, sans avoir à raccorder manuellement les guides ni à renseigner leurs dimensions. |
| <a href="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](../web/docs/nodes/NexusTools_RegionsAssembler/fr_FR.md) | Réintégrez les séquences générées à leur emplacement exact dans la vidéo, image et son compris. Les séquences déjà produites sont réutilisées plutôt que recalculées. |

### Diarisation

| Capture d'écran | Node | Ce qu'il fait |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](../web/docs/nodes/NexusTools_LoadSeparationModel/fr_FR.md) | Chargez Mel-Band RoFormer, le modèle utilisé en première étape par Speaker Diarization pour isoler les voix de la musique et des autres sons. |
| <a href="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](../web/docs/nodes/NexusTools_DiarizationModelsLoader/fr_FR.md) | Identifiez immédiatement les modèles de diarisation installés parmi les quatre pris en charge, puis activez celui de votre choix, ou aucun. Un modèle manquant ne provoque pas d'erreur : le node affiche l'état de chacun. |
| <a href="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](../web/docs/nodes/NexusTools_SpeakerDiarization/fr_FR.md) | Répartissez un enregistrement sur une piste par locuteur (quatre au maximum), avec les sorties supplémentaires `vocals` et `non_vocals`. Retouchez le résultat sur une forme d'onde interactive ou sélectionnez vous-même les passages avec Manual Selection, sans modèle de diarisation. Les fonctions Pause, Continue et Regenerate sont intégrées. |

### Outils

| Capture d'écran | Node | Ce qu'il fait |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](../web/docs/nodes/NexusTools_StartSeconds/fr_FR.md) | Définissez une position de départ en secondes à l'aide de boutons, d'un curseur ou d'un champ numérique, pour Load Audio, Load Video ou toute autre entrée de type FLOAT. |
| <a href="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](../web/docs/nodes/NexusTools_DurationSeconds/fr_FR.md) | Définissez de la même façon la durée en secondes à conserver dans Load Audio ou Load Video. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](../web/docs/nodes/NexusTools_IsGroupActive/fr_FR.md) | Renvoie TRUE ou FALSE selon l'état des groupes sélectionnés. Une partie du workflow peut ainsi dépendre de l'activation d'un groupe. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](../web/docs/nodes/NexusTools_IsActiveGroupSwitch/fr_FR.md) | Transmet `input_A` lorsque les groupes sélectionnés sont actifs, ou `input_B` dans le cas contraire. Basculez ainsi entre deux images, modèles ou textes en activant ou désactivant un groupe. |

La catégorie Outils comprend également [**Clear Results**](#clear-results), un utilitaire à bouton unique qui ne participe pas à l'exécution du workflow (voir ci-dessous).

### <a id="clear-results"></a>Clear Results

**Clear Results - NexusTools**, disponible dans la bibliothèque sous *NexusTools > Utils*, est un utilitaire et non un node de traitement : il ne possède ni entrée ni sortie et ne participe jamais à l'exécution du workflow. Il n'est donc pas inclus dans le total des 23 nodes. Placez-le où vous le souhaitez dans le workflow, puis cliquez sur **CLEAR ALL RESULTS** pour effacer les résultats affichés par les nodes NexusTools du workflow à l'écran, y compris ceux des sous-graphes. À la prochaine exécution, la diarisation, la conversion vocale ou le mixage seront recalculés. Vous repartez ainsi de zéro sans modifier vos réglages.

Les connexions, les valeurs des widgets, les sources, les régions, les retouches, les presets, les réglages des nodes, les modèles chargés et les fichiers enregistrés sont conservés. Aucune exécution n'est mise en file d'attente : il vous appartient de relancer le workflow. L'opération est refusée si un workflow est en cours d'exécution ou en attente, ou si le même workflow est ouvert dans un autre onglet. Pour en savoir plus : [Clear Results](../web/docs/nodes/NexusTools_ClearResults/fr_FR.md).

---

## <a id="installation"></a>📥 Installation

Les nodes NexusTools **ne téléchargent ni n'installent automatiquement de modèles ou de paquets**. Installez d'abord l'extension et ses dépendances Python en suivant les instructions ci-dessous. Installez ensuite les modèles manuellement (voir [Modèles](#models)) ou, sous Windows, à l'aide de l'utilitaire facultatif [NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows).

### ComfyUI Manager / Comfy Registry (recommandé)

Dans **ComfyUI Manager**, recherchez **NexusTools** (identifiant dans le Registry : `comfyui-nexustools`, éditeur : `nexusfred`), installez l'extension, puis redémarrez ComfyUI. En ligne de commande avec Comfy CLI : `comfy node install comfyui-nexustools`. Vérifiez ensuite la présence de [torchaudio](#torchaudio-required) et, pour les modèles de diarisation A et D ou le Voice Changer, de [ONNX Runtime](#onnx-runtime-optional). Aucun de ces deux paquets ne figure dans `requirements.txt`.

### <a id="manual-installation"></a>Installation manuelle

1. Clonez le dépôt dans `ComfyUI/custom_nodes/` :

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **Installez les dépendances Python (obligatoire).**

   > **La copie ou le clonage du dossier NexusTools ne suffit pas à installer les dépendances Python.** Exécutez une fois la commande correspondant à votre installation, avec l'interpréteur Python utilisé par ComfyUI et non avec un autre Python présent sur votre système.

   **Installation standard de ComfyUI.** Placez-vous à la racine de ComfyUI après avoir activé son environnement Python (venv ou conda) :

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Version portable Windows.** Depuis le dossier qui contient `python_embeded` et `ComfyUI` :

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   Le fichier `requirements.txt` installe `sherpa-onnx==1.13.8`, `librosa` et `rotary-embedding-torch`. Il n'installe pas `torch` et ne modifie jamais la version présente.

3. **Redémarrez ComfyUI** une fois les dépendances installées. Les nodes apparaissent dans la bibliothèque, sous **NexusTools**.

NexusTools s'appuie sur l'API V3 de ComfyUI (`comfy_api.latest`) et nécessite donc une version récente de ComfyUI.

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager (Windows)

Cet utilitaire facultatif pour Windows permet d'installer, de vérifier et de supprimer les modèles NexusTools, de diagnostiquer et de réparer ONNX Runtime pour les GPU NVIDIA, et de restaurer les sauvegardes correspondantes. Aucune modification n'est effectuée sans votre accord. Toutes ces opérations peuvent également être réalisées manuellement, comme expliqué dans ce README.

<a href="../web/asset/help/nexustools_setup_main.webp"><img src="../web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager : la section Overview"></a>

<p align="center"><sub>Illustration de l'interface avec des valeurs de démonstration. La section Overview affiche l'état de votre propre installation.</sub></p>

**Prérequis :** NexusTools et ses dépendances Python doivent être installés au préalable (étape 2 de l'[Installation manuelle](#manual-installation), ou via ComfyUI Manager). Le Setup ne procède pas à l'installation de `requirements.txt`, de `torch` ni de `torchaudio`.

**Pour le lancer :** fermez ComfyUI, puis double-cliquez sur

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

directement à son emplacement, sans rien copier ni installer. Quel que soit le répertoire courant, l'utilitaire intervient exclusivement sur l'installation de ComfyUI dans laquelle il se trouve : version portable Windows (`python_embeded` à côté du dossier `ComfyUI`) ou installation standard (`ComfyUI\venv` ou `ComfyUI\.venv`). Aucun droit administrateur n'est requis et aucun réglage système n'est modifié. Si aucun environnement Python n'est détecté, ou si plusieurs sont présents, l'utilitaire indique le problème au lieu de choisir arbitrairement.

L'interface se compose de cinq sections :

| Section | Ce qu'elle montre et fait |
| --- | --- |
| **Overview** | Diagnostic de l'installation à l'ouverture de la fenêtre, en lecture seule : ComfyUI, Python, GPU et pilote, PyTorch / CUDA, ONNX Runtime, modèles, dossiers de modèles et sauvegardes. |
| **Models** | État des groupes de modèles (Mel-Band RoFormer, modèles de diarisation A, B / D, C et Fun-CosyVoice3) : *Installed*, *Missing* ou *Incomplete*, avec leur emplacement et leur taille. Sélectionnez les groupes, puis cliquez sur **Install selected** ou **Remove selected**. |
| **ONNX Runtime** | Vérification effective de l'accélération ONNX Runtime sur votre GPU NVIDIA, à l'aide d'un petit modèle intégré. Identification des distributions installées et possibilité de réparation en cas de problème. |
| **Paths** | Dossiers utilisés par ComfyUI pour `audio_separation`, `diarization` et `cosyvoice`, dans leur ordre de recherche, ainsi que le fichier `extra_model_paths.yaml`. |
| **Backups** | Sauvegardes d'ONNX Runtime créées avant chaque réparation. Le bouton **Restore…** permet de restaurer une sauvegarde valide. |

Le bouton **Show log** ouvre le journal détaillé des vérifications et des modifications. Utilisez **Copy all** pour le copier dans le presse-papiers.

**Installation des modèles.** Chaque fichier est téléchargé depuis sa source (voir les liens de la section [Modèles](#models)) sous un nom temporaire, `<name>.part`. Sa taille exacte et, lorsqu'elle est publiée par la source, son empreinte SHA-256 sont vérifiées avant le renommage définitif. Si vous cliquez sur **Cancel**, le fichier `.part` est conservé afin de reprendre le téléchargement lors de la prochaine installation. Un fichier valide n'est jamais téléchargé une seconde fois, un fichier invalide n'est jamais écrasé et les modèles existants ne sont pas déplacés. Les modèles B et D partagent deux fichiers : ils constituent donc un seul groupe de téléchargement.

**Dossiers de modèles externes (`extra_model_paths.yaml`).**

- En l'absence de `extra_model_paths.yaml`, l'installation démarre directement dans `ComfyUI\models\…`, sans dialogue ni création de fichier YAML.
- Si ce fichier existe, une seule fenêtre permet de choisir entre **Install in the external models directory** (le chemin `base_path` ou les dossiers déjà déclarés) et **Install in the default ComfyUI models directory**. Les chemins exacts sont affichés ; si plusieurs destinations externes sont définies, chacune est proposée. Les destinations inutilisables sont grisées et accompagnées d'une explication. Un YAML illisible interrompt l'installation avec un message d'erreur : aucune redirection vers un autre dossier n'est effectuée à votre insu.
- Le choix d'une destination externe entraîne également l'ajout des déclarations manquantes dans une section `nexustools`, uniquement pour les types de modèles nécessaires (`audio_separation`, `diarization`, `cosyvoice`). Les lignes à ajouter sont affichées avant validation. Les déclarations existantes sont réutilisées, sans doublons ni modification de vos propres sections. Le YAML d'origine est sauvegardé ; ses commentaires, sa mise en forme et ses fins de ligne sont préservés. Le nouveau fichier est contrôlé avant de remplacer l'ancien. Redémarrez ensuite ComfyUI, qui ne lit ce fichier qu'au démarrage.

**Désinstallation des modèles.** La fenêtre de confirmation indique chaque fichier à supprimer, sa taille et le sort des dossiers externes concernés. Si un dossier devient vide, il est supprimé avec sa déclaration dans `extra_model_paths.yaml` ; la section `nexustools` est également retirée lorsqu'elle ne contient plus de déclaration. Si le dossier contient d'autres fichiers ou des modèles NexusTools que vous souhaitez conserver, ni le dossier ni sa déclaration ne sont modifiés. Le dossier de base, les liens et les dossiers déclarés dans vos propres sections ne sont jamais supprimés. La suppression des fichiers est définitive, sans passage par la Corbeille.

**Réparation d'ONNX Runtime.** En cas de problème (absence d'ONNX Runtime, distribution CPU, OpenVINO ou DirectML, coexistence de distributions qui écrasent mutuellement leurs fichiers, ou version de CUDA incompatible), **Repair ONNX Runtime** explique la cause. ComfyUI étant fermé, l'utilitaire sauvegarde les fichiers d'ONNX Runtime et vérifie leur empreinte SHA-256, désinstalle toutes les distributions, installe `onnxruntime-gpu` dans une version compatible avec le CUDA de votre PyTorch (voir [le tableau](#onnx-runtime-on-nvidia-gpus)), avec l'option `--no-deps`, puis relance le test GPU. Si l'installation ou le test échoue, l'état précédent est automatiquement restauré. Pendant la modification de l'environnement Python, il est impossible d'annuler l'opération ou de fermer la fenêtre. Le téléchargement représente environ 160 à 230 Mo depuis PyPI.

**Sauvegardes.** Chaque réparation crée un dossier dédié dans `backup\NexusTools\onnxruntime\` (à côté de `python_embeded` pour une installation portable, ou dans `ComfyUI` pour une installation standard), contenant notamment `ROLLBACK.bat` et `manifest.json`. Dans **Backups**, le bouton **Restore…** restaure les fichiers sauvegardés et les vérifie un par un. La restauration est refusée si ONNX Runtime a été modifié depuis la réparation ou si la sauvegarde a été déplacée ou copiée. Les sauvegardes de `extra_model_paths.yaml` sont conservées dans `backup\NexusTools\configuration\`. Aucune sauvegarde n'est supprimée automatiquement ; vous pouvez effacer celles dont vous n'avez plus besoin.

**Protection ComfyUI-Manager (facultative).** Après une réparation réussie, le Setup peut inscrire `onnxruntime`, `onnxruntime-openvino` et `onnxruntime-directml` dans la liste d'exclusion `pip_blacklist.list` de ComfyUI-Manager, afin d'éviter que le Manager ne les réinstalle avec une autre extension. Cette protection a toutefois des limites :

- Seules les installations effectuées par ComfyUI-Manager (interface graphique ou `cm-cli`) tiennent compte de ce fichier. Les commandes manuelles `pip` ou `uv`, les scripts `install.py` des nodes et les autres installateurs l'ignorent.
- La copie de la liste située dans le dossier du paquet Python `comfyui_manager` disparaît lors d'une mise à jour ou d'une réinstallation du Manager. Relancez le Setup pour vérifier la protection.
- Un node nécessitant l'accélération OpenVINO ou DirectML fonctionne alors sur le CPU.
- Pour désactiver la protection, supprimez les lignes correspondantes.

**Limites.**

- Windows 10 (version 1803 ou ultérieure) et Windows 11, en installation portable ou standard. ComfyUI Desktop, Linux et macOS ne sont pas pris en charge : installez les modèles manuellement.
- Les dossiers de modèles définis dans les arguments de lancement de ComfyUI (`--extra-model-paths-config`, `--base-directory`) ne sont pas détectés.
- Aucune empreinte de contrôle n'est publiée pour le modèle de segmentation `model.onnx` de B et D ; elle ne peut donc pas être vérifiée. Le paquet wheel `onnxruntime-gpu` n'est pas verrouillé par une empreinte : pip s'appuie sur son index de paquets.
- Le contrôle des processus ComfyUI ne détecte pas les instances lancées par un autre utilisateur Windows ou avec des droits administrateur. Fermez-les vous-même.
- Une stratégie de groupe imposant la politique d'exécution PowerShell empêche l'ouverture de l'utilitaire.

Instructions détaillées : [Téléchargement et installation des modèles](../web/docs/models/downloads/fr_FR.md).

### <a id="torchaudio-required"></a>torchaudio (obligatoire)

NexusTools nécessite **une version de `torchaudio` correspondant à la version de `torch` installée et au même type d'accélération (CUDA, ROCm, XPU, CPU)**. Les installations officielles de ComfyUI (version portable Windows, ComfyUI Desktop et commandes d'installation de son README) l'incluent déjà. Les versions récentes de ComfyUI ne le déclarent toutefois plus dans leur propre `requirements.txt`. Une installation manuelle peut donc en être dépourvue : ComfyUI affiche alors `No module named 'torchaudio'` et aucun node NexusTools n'apparaît.

Effectuez cette vérification avec l'interpréteur Python de ComfyUI :

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

Si `torchaudio` est absent, installez **uniquement** `torchaudio`, dans la version correspondant à `torch`, depuis le même index PyTorch que celui utilisé pour installer `torch`. L'option `--no-deps` empêche pip de modifier `torch`. Exemple pour `torch 2.11.0+cu130` :

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

Remplacez `2.11.0` par la version de `torch` utilisée (sans le suffixe `+...`) et `cu130` par l'identifiant d'accélération approprié (`cu128`, `rocm7.2`, `xpu`, `cpu`, etc. ; consultez le README de ComfyUI pour votre matériel). **N'exécutez pas** un simple `pip install torchaudio` : vous risqueriez de remplacer la version GPU de `torch`. C'est pourquoi `torchaudio` est volontairement absent du fichier `requirements.txt` de NexusTools.

### <a id="onnx-runtime-optional"></a>ONNX Runtime (facultatif)

Les modèles de diarisation **A** (SortFormer v2.1) et **D** (ERes2Net Fixed Centroids), ainsi que **Voice Changer**, nécessitent le paquet Python `onnxruntime`, dans **une seule** distribution adaptée à votre matériel (`onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino`, etc.). Ces distributions sont incompatibles entre elles et pip ne peut pas déterminer si l'une d'elles est déjà installée. ONNX Runtime n'est donc volontairement **pas** déclaré dans `requirements.txt` : installez une seule fois la distribution nécessaire. En son absence, NexusTools se charge normalement ; Diarization Models Loader affiche *Runtime dependency missing* et Voice Changer Model Loader indique le nom du paquet manquant.

| Fonction | Paquets Python |
| --- | --- |
| Tous les nodes | `torch`, `torchaudio` (voir ci-dessus) |
| Load Separation Model (Mel-Band RoFormer) | `librosa`, `rotary-embedding-torch` (dans `requirements.txt`) |
| Modèle de diarisation A | `onnxruntime` ; `onnxruntime-gpu` pour utiliser un GPU NVIDIA, voir [ci-dessous](#onnx-runtime-on-nvidia-gpus) |
| Modèle de diarisation B | `sherpa-onnx==1.13.8` (dans `requirements.txt`) |
| Modèle de diarisation C | rien de plus |
| Modèle de diarisation D | `sherpa-onnx==1.13.8` et `onnxruntime` |
| Voice Changer | `onnxruntime` (pour deux petites parties de son modèle) |

Si `librosa` ou `rotary-embedding-torch` manque, l'extension reste disponible. Load Separation Model indique quel paquet est absent lorsqu'il est exécuté.

### <a id="onnx-runtime-on-nvidia-gpus"></a>ONNX Runtime sur les GPU NVIDIA

Pour exécuter SortFormer (modèle A) sur le GPU NVIDIA, `onnxruntime-gpu` doit être compilé pour la même version majeure de CUDA que PyTorch et être installé **seul**. Les distributions `onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino` et `onnxruntime-directml` utilisent le même dossier : l'installation d'une seconde distribution écrase les fichiers de la première, généralement au profit de la version CPU. Certaines extensions déclarent `onnxruntime` ou `onnxruntime-openvino` dans leur `requirements.txt`. Leur installation ou leur mise à jour peut donc réintroduire le conflit.

| PyTorch | onnxruntime-gpu | Statut |
| --- | --- | --- |
| CUDA 13 (`cu130`) | `1.32.0` | testé |
| CUDA 12 (`cu126`, `cu128`, ...) | `1.26.0` (CUDA 12.8, la dernière version pour CUDA 12) | pas encore testé sur une machine CUDA 12 |
| AMD, Intel, Apple ou CPU | laissez votre version telle quelle | SortFormer tourne sur le CPU |

Pour savoir sur quel périphérique SortFormer a été exécuté, consultez les `notes` de la sortie `segments_info` de Speaker Diarization. La première indique `sortformer_v2_1 ran on CUDA` ou `... on CPU`. Si un GPU NVIDIA est disponible mais n'a pas été utilisé, un avertissement précise la cause. Ce même avertissement est inscrit une fois dans la console de ComfyUI au chargement du modèle ; chaque exécution de SortFormer produit également une ligne, par exemple `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0`. La mention `CUDA` désigne le périphérique principal de la session ONNX Runtime et ne signifie pas que toutes les opérations s'y exécutent : ONNX Runtime conserve volontairement certaines petites opérations liées aux dimensions des tenseurs sur le CPU.

Sous Windows, la section **ONNX Runtime** du [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) effectue ces vérifications et propose une réparation avec sauvegarde et possibilité de restauration. Le seul paquet qu'elle installe est `onnxruntime-gpu`. Elle peut également ajouter les distributions concurrentes à `pip_blacklist.list` de ComfyUI-Manager, une liste prise en compte uniquement lors des installations effectuées par le Manager.

### Problème connu : « Windows fatal exception: access violation » au chargement du premier modèle (DynamicVRAM)

Sous Windows, ComfyUI peut parfois se fermer brutalement avec l'erreur `Windows fatal exception: access violation` lors du premier chargement d'un modèle sur le GPU. Avec NexusTools, ce problème se manifeste souvent au moment où Speaker Diarization charge Mel-Band RoFormer (« Requested to load MelBandRoformer »), puisqu'il s'agit généralement du premier chargement sur le GPU de la session.

Il ne s'agit pas d'un bug de NexusTools, mais d'un problème de comfy-aimdo, la bibliothèque qui gère DynamicVRAM dans ComfyUI. À certains démarrages, les hooks CUDA sous Windows sont initialisés dans un état défectueux ([comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75) ; correctif proposé dans [#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)). Le problème est intermittent et peut concerner n'importe quel modèle, pas seulement ceux de NexusTools. En attendant une version de comfy-aimdo intégrant le correctif :

- Redémarrer l'ordinateur peut l'éviter, car le problème dépend de la disposition de la mémoire au démarrage de ComfyUI.
- S'il se reproduit, lancez ComfyUI avec `--disable-dynamic-vram`. NexusTools fonctionne de la même façon avec ou sans DynamicVRAM.
- Mettez ComfyUI à jour quand une version contenant le correctif de comfy-aimdo est disponible.

---

## Pin / Unpin

NexusTools ajoute un bouton **Pin** / **Unpin** à la barre d'outils qui apparaît au-dessus d'une sélection dans ComfyUI. Il permet de verrouiller ou de déverrouiller en un clic les nodes et les groupes sélectionnés. Le gain est particulièrement appréciable pour les groupes, qui nécessitent normalement un clic droit, puis **Edit Group** et **Pin**. En mode Nodes 2.0, les versions récentes de ComfyUI ne proposent même plus Pin dans le menu contextuel des groupes.

| Pin (aucun élément sélectionné n'est épinglé) | Unpin (tous les éléments sélectionnés sont épinglés) |
| :---: | :---: |
| <img src="../web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="La barre d'outils de sélection avec le bouton Pin, deuxième en partant de la droite"> | <img src="../web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="La barre d'outils de sélection avec le bouton Unpin, deuxième en partant de la droite"> |

- Le bouton appelle la commande native **Pin/Unpin Selected Items** de ComfyUI. L'état d'épinglage est enregistré dans le workflow, exactement comme avec la commande d'origine, pour tous les nodes et groupes, NexusTools ou non.
- Un groupe épinglé ne peut être ni déplacé ni redimensionné. Un node épinglé ne peut être ni déplacé, ni redimensionné, ni replié. Une icône l'indique ; son fonctionnement reste inchangé et il conserve sa position si son groupe est déplacé.
- Si la sélection contient à la fois des éléments épinglés et non épinglés, aucun des deux boutons ne s'affiche. Les Reroutes et les autres types d'éléments ne sont pas modifiés.
- Pour masquer le bouton, choisissez **Disabled** dans *Settings > NexusTools > Canvas > Pin / Unpin*. Les éléments déjà épinglés le restent.

Détails : [Pin](../web/docs/guides/pin/fr_FR.md) et [Unpin](../web/docs/guides/unpin/fr_FR.md).

---

## <a id="comfyui-settings-nexustools"></a>⚙️ Réglages ComfyUI : NexusTools

<a href="../web/asset/help/nexustools_settings_main.webp"><img src="../web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="La section NexusTools de la fenêtre Settings de ComfyUI"></a>

Les réglages généraux de NexusTools sont accessibles dans **Settings** de ComfyUI (roue dentée en bas à gauche), rubrique **🛠️ NexusTools**. Ils sont enregistrés dans votre profil utilisateur et s'appliquent à l'ensemble des workflows, sans être stockés dans ces derniers. Chaque modification est sauvegardée immédiatement et prend effet aussitôt, sauf indication contraire. Les réglages propres à un node sont accessibles depuis son panneau **⚙** et sont enregistrés avec lui dans le workflow. La commande *Save as default* permet de les utiliser comme valeurs par défaut pour les nouveaux nodes du même type.

**Drag & Drop : action par défaut pour les images, les vidéos et les fichiers audio.** Pour chaque type de fichier, choisissez le node à créer lorsqu'un fichier est déposé dans une zone libre du canvas. L'option *Original behavior*, sélectionnée par défaut, conserve le comportement natif de ComfyUI. Les options disponibles sont présentées ci-dessous dans l'ordre de l'interface :

| Média | Pack de nodes | Node |
| --- | --- | --- |
| Image | — | *Original behavior* (par défaut) |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| Vidéo | — | *Original behavior* (par défaut) |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| Audio | — | *Original behavior* (par défaut) |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

Lorsqu'un node de chargement est sélectionné, chaque fichier déposé crée son propre node, même s'il contient un workflow. Pour ouvrir le workflow associé, maintenez <kbd>Ctrl</kbd> en déposant **un seul** fichier. Si le node de chargement choisi n'est pas installé, ComfyUI utilise son node natif.

**Couleurs des nodes (Appearance).** **NexusTools Node Header Color** (par défaut `0098fd`) et **NexusTools Node Body Color** (`1c324d`) définissent les couleurs du titre et du corps des nodes NexusTools, sauf lorsqu'une couleur a été attribuée individuellement à un node. **NexusTools Default Color** (`0098fd`) définit la couleur d'accentuation des éléments communs de l'interface (boutons et curseurs des panneaux de réglages, icônes **⚙** et **?** de la barre d'outils de sélection). **Pause Color** et **Pass Color** définissent les couleurs de toutes les commandes Pause | Pass. **Reset Colors to Factory Defaults…** rétablit uniquement ces cinq couleurs. Cliquez sur une couleur pour ouvrir le sélecteur NexusTools : teinte et nuance, saisie HEX, palette de 48 couleurs prédéfinies et couleurs personnalisées enregistrées.

Les autres réglages :

| Groupe | Réglages |
| --- | --- |
| General | **Default Help Language** : choix de la langue de l'aide parmi huit langues |
| Notifications | Notification lorsqu'un node est en pause : **Beep** (sons prédéfinis ou son personnalisé) ou **Beep Visual** (contour clignotant ou fixe, ou alerte au centre de l'écran) |
| Load Audio | **Waveform Color** : couleur de la forme d'onde dans Load / Preview / Save Audio ; **Default Output Mode** : mode initial de Load Audio (Standard ou Advanced) |
| Audio | **Mixer Sample Rate** : fréquence d'échantillonnage de 44,1, 48 (par défaut) ou 96 kHz |
| Canvas | Affichage du bouton **Pin / Unpin** : Enabled (par défaut) ou Disabled |
| Video Frame Extractor | **Default Output Directory** : dossier d'export par défaut (`Output`) |
| Regions Assembler | **Default Cache Retention** : durée de conservation du cache d'un nouveau node (24 h, 48 h, 1 semaine, 1 mois ou durée personnalisée en heures) |
| Node Defaults | **Export…**, **Import…** et **Reset…** : exportation, importation et réinitialisation des réglages par défaut des nouveaux nodes |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…** : réinitialisation générale des réglages NexusTools (les workflows, les nodes existants, les sons et les presets FX sont conservés) |

Description complète des réglages, des options et de leurs valeurs par défaut : [Réglages NexusTools](../web/docs/guides/settings/fr_FR.md).

<br clear="right">

---

## <a id="models"></a>📦 Modèles

Installez uniquement les modèles nécessaires aux nodes que vous utilisez. Téléchargez les fichiers et placez-les exactement aux emplacements indiqués ou, sous Windows, utilisez le [Setup & Model Manager](#nexustools-setup-and-model-manager-windows). Les nodes eux-mêmes ne téléchargent jamais de modèles. Vous pouvez aussi utiliser un dossier déclaré pour le type de modèle correspondant dans `extra_model_paths.yaml` (redémarrez ComfyUI après toute modification). Instructions détaillées : [Téléchargement et installation des modèles](../web/docs/models/downloads/fr_FR.md).

### Séparation audio : Mel-Band RoFormer

Utilisé par **Speaker Diarization**, via le node **Load Separation Model**.

| Fichier | Taille | Dossier | Téléchargement | Documentation |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456,5 Mo | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](../web/docs/nodes/NexusTools_LoadSeparationModel/fr_FR.md) |

Version au format `.safetensors` du modèle d'origine ([KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer), licence MIT).

### Diarisation des locuteurs : quatre configurations

Ces modèles sont utilisés par **Speaker Diarization** via **Diarization Models Loader**. Installez-en un ou plusieurs, puis activez dans ce node celui qui convient à votre workflow. Aucun modèle de diarisation n'est nécessaire lorsque vous utilisez uniquement **Manual Selection**. Le node recherche les noms de fichiers exacts indiqués ci-dessous dans `ComfyUI/models/diarization/` et ignore les autres fichiers.

| Emplacement | Modèle | Fichiers (dans `ComfyUI/models/diarization/`) | Taille | Runtime | Documentation et licence |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx` ([téléchargement](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)) | 492,2 Mo | `onnxruntime` | [Page du modèle A](../web/docs/models/sortformer_v2_1/fr_FR.md) : une conversion ONNX communautaire du [modèle de NVIDIA](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1) (NVIDIA Open Model License) |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`, issu de l'[archive](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2) extraite (7,0 Mo)<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` ([téléchargement](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)) | 7,0 Mo + 39,6 Mo | `sherpa-onnx==1.13.8` | [Page du modèle B](../web/docs/models/sherpa_pyannote_3_0_eres2net_base/fr_FR.md) : versions publiées de sherpa-onnx (Apache-2.0) ; poids de segmentation MIT (CNRS) |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo` ([téléchargement](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)) | 198,7 Mo | `torch` / `torchaudio` uniquement | [Page du modèle C](../web/docs/models/nemotron3_diarization/fr_FR.md) : [NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization) (OpenMDW 1.1) |
| **D** | ERes2Net Fixed Centroids | les deux fichiers de **B**, rien de plus à télécharger | — | `sherpa-onnx==1.13.8` et `onnxruntime` | [Page du modèle D](../web/docs/models/eres2net_fixed_centroid/fr_FR.md) : nombre de locuteurs explicite uniquement, pas de parole superposée |

La taille indiquée pour le modèle de segmentation de B est celle de l'archive `.tar.bz2`.

### Conversion de voix : Fun-CosyVoice3-0.5B-2512

Le **Voice Changer** utilise ce modèle, chargé par **Voice Changer Model Loader**. Seuls cinq fichiers de [FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) sont nécessaires (révision Hugging Face `29e01c4e8d000f4bcd70751be16fa94bf3d85a18`, environ 2,4 Go au total). La taille et l'empreinte SHA-256 de chacun sont vérifiées avant le chargement. Placez-les dans `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/` (nom de dossier recommandé), ou dans un dossier déclaré comme `cosyvoice` dans `extra_model_paths.yaml`. Les cinq fichiers peuvent également se trouver dans un même sous-dossier de celui-ci (`snapshots/<revision>/`).

| Fichier | Taille | Téléchargement |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,9 ko | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,33 Go | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,2 Mo | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,5 Mo | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,3 Mo | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Le nom du dossier ne détermine pas l'identité du modèle, mais il est enregistré dans le workflow. Si vous ouvrez un workflow provenant d'une machine où ce dossier porte un autre nom, le node de chargement affiche un avertissement jusqu'à ce que vous sélectionniez le dossier correspondant à votre installation. Pour les étapes d'installation, les messages d'erreur et la dépendance `onnxruntime`, consultez [Voice Changer Model Loader](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/fr_FR.md). Avant d'utiliser le modèle, prenez connaissance de sa licence sur sa fiche de présentation (model card).

Les tailles exactes en octets et les empreintes de contrôle sont indiquées dans la documentation de chaque modèle. NexusTools ne distribue aucun poids de modèle.

Sous Windows, le [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) permet d'installer, de vérifier et de supprimer ces modèles depuis les mêmes sources, en utilisant pour chacun une révision ou une version déterminée.

---

## <a id="example-workflows"></a>🔀 Workflows d'exemple

NexusTools est fourni avec six workflows d'exemple, accessibles dans le menu **Templates** de ComfyUI ainsi que dans le dossier [`workflows/`](../workflows/).

| Workflow | Ce qu'il montre | Modèles | Autres packs de nodes |
| --- | --- | --- | --- |
| [Load / Save Audio](../workflows/nexustools_load_save_audio.json) | Sélection d'un passage audio avec Start / Duration Seconds, puis export avec Save Audio (FULL, TRIM, MERGE). | aucun | ComfyUI-Pixaroma (note) |
| [Load / Save Video](../workflows/nexustools_load_save_video.json) | Découpage et export d'une séquence vidéo avec les fonctions Pause / Continue de Save Video. | aucun | ComfyUI-Pixaroma (note) |
| [Mixer](../workflows/nexustools_mixer.json) | Mixage de deux pistes, FX Loader avec De-plosive, presets de piste et de master, puis export avec Save Audio. | aucun | ComfyUI-Pixaroma (note) |
| [Speaker](../workflows/nexustools_speaker.json) | Isolation des voix et répartition d'un enregistrement sur une piste par locuteur. | Mel-Band RoFormer + modèle de diarisation A (activez un autre modèle installé dans le loader si vous préférez) | ComfyUI-Pixaroma (note) |
| [Speaker + Voice Changer + Mixer](../workflows/nexustools_speaker_voice_changer_mixer.json) | Création d'une nouvelle bande-son pour une vidéo existante : isolation et identification des locuteurs, remplacement des voix, mixage avec effets, comparaison des bandes-son d'origine et modifiée, puis export de la vidéo. L'image n'est pas régénérée. | Mel-Band RoFormer, modèle de diarisation A, Fun-CosyVoice3 (+ `onnxruntime`) | ComfyUI-Pixaroma (note, étiquettes) |
| [Regions Generator · MiniMax H3](../workflows/nexustools_region_generator_minimax_h3.json) | Régénération de séquences vidéo sélectionnées avec MiniMax H3, puis réintégration à leur emplacement d'origine. | MiniMax H3 (voir ci-dessous) | ComfyUI-Pixaroma, ComfyUI-KJNodes, ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma, ComfyUI-KJNodes et ComfyUI-WanVideoWrapper ne sont pas des dépendances de NexusTools.** Ces extensions interviennent uniquement dans les workflows d'exemple : [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) pour les notes d'information (instructions et liens), ainsi que les étiquettes et nodes auxiliaires des workflows les plus élaborés ; [ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes) pour un node de prévisualisation du workflow Regions Generator ; [ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper) pour le node de normalisation de la sonie (`NormalizeAudioLoudness`). Sans ces extensions, ComfyUI signale les nodes manquants à l'ouverture du workflow. Les nodes NexusTools restent fonctionnels, mais la note d'information du workflow ne s'affiche pas. Les nodes MiniMax H3 utilisés dans Regions Generator (échantillonnage, chargement des modèles et décodage VAE) font partie de ComfyUI lui-même et nécessitent une version prenant en charge MiniMax H3.

Fichiers MiniMax H3 utilisés par le workflow Regions Generator, d'après sa note d'information :

| Fichier | Taille | Dossier |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19,5 Go | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14,6 Go | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4,9 Go | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 Mo | `ComfyUI/models/vae/` |

Autres versions du modèle de diffusion : [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models).
Licence : [MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE).

---

## <a id="nexustools-help"></a>📚 Aide NexusTools

Une fenêtre d'aide unique, intégrée à ComfyUI, donne accès à toute la documentation de l'extension. Son ouverture ou sa fermeture ne modifie jamais le workflow et ne déclenche aucune exécution.

- **Aide contextuelle :** sélectionnez un node NexusTools, puis cliquez sur **?** dans la barre d'outils de sélection de ComfyUI. L'aide s'ouvre à côté du node, directement sur la page correspondante. Le bouton **⚙** du node figure également dans cette barre. Aucun des deux ne s'affiche si l'option *Show selection toolbox* de ComfyUI est désactivée. Le lien *Installation instructions* de Diarization Models Loader ouvre les pages consacrées aux modèles.
- **Accès direct :** utilisez <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> ou la commande **NexusTools Help**. Le raccourci est modifiable dans les réglages Keybinding de ComfyUI.
- **Recherche** dans les titres, les mots-clés et le texte de la documentation. Les pages sont classées dans les rubriques Pour commencer, Audio (avec FX), Vidéo, Outils, Diarisation et Modèles.
- **Huit langues :** anglais, français, espagnol, allemand, italien, chinois simplifié, japonais et coréen. Lorsqu'une page n'est pas traduite, elle s'affiche en anglais.
- **Réglages :** les paramètres généraux se trouvent dans **Settings > NexusTools** (voir [Réglages ComfyUI : NexusTools](#comfyui-settings-nexustools)). Les paramètres propres à chaque node sont accessibles depuis son panneau **⚙** et enregistrés dans le workflow. *Save as default* permet de les utiliser pour les nouveaux nodes du même type.

Pour les contributeurs : `web/nexustools_help.js` contient la visionneuse et son API `openNexusToolsHelp({ document, section })` ; `web/nexustools_help_registry.js` contient l'index des documents ; `web/nexustools_settings.js` gère les réglages généraux. Les pages se trouvent dans `web/docs/<id>/<locale>.md`. Pour ajouter une page, créez son fichier `en_US.md`, puis ajoutez une entrée dans le registre. Le README anglais et [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) sont affichés tels quels dans l'aide.

---

## Sécurité

NexusTools est conçu pour une utilisation locale et mono-utilisateur, depuis un navigateur sur l'ordinateur qui exécute ComfyUI.

ComfyUI ne dispose pas d'un système d'authentification : toute personne ayant accès à son port réseau peut utiliser ComfyUI et NexusTools. Conservez l'adresse `127.0.0.1` (par défaut). Avant de rendre ComfyUI accessible via `--listen`, un reverse proxy ou un tunnel, mettez en place une authentification au niveau du proxy.

Video Frame Extractor peut enregistrer des images PNG en dehors du dossier output de ComfyUI, avec les droits du compte qui exécute ComfyUI. Aucun fichier existant n'est écrasé et chaque export crée un nouveau dossier dédié.

- La saisie d'un chemin absolu dans Destination et le bouton **Browse…** ne sont disponibles que depuis une page ouverte à l'adresse `localhost`, `127.0.0.1` ou `[::1]`, sur l'ordinateur qui exécute ComfyUI, sans proxy. Les autres requêtes ne peuvent exporter que dans le dossier output.
- Ce contrôle est un filtre d'accès, et non une authentification. Tout programme exécuté sur cet ordinateur le franchit, de même qu'un tunnel SSH vers `localhost`.
- Avec `--enable-cors-header`, d'autres sites web peuvent appeler l'API de ComfyUI, notamment pour exporter des fichiers dans le dossier output.
- La progression de l'export, ainsi que son dossier de destination, est transmise à toutes les pages connectées à la même instance de ComfyUI.

Le bouton **Open** de Save Video lance le lecteur vidéo par défaut sur l'ordinateur qui exécute ComfyUI. Cette action est accessible à toute page pouvant communiquer avec ComfyUI.

---

## Structure du projet

```
ComfyUI-NexusTools/
    __init__.py       # extension entry point (V3 API) + the pack's HTTP routes
    nodes/            # one module per node, plus the shared diarization modules;
                      # diarization_models.py = the model catalogue / detection / bundle
    web/              # frontend extensions, the NexusTools Help (nexustools_help*.js), its pages (web/docs/)
                      # and images (web/asset/)
    locales/          # ComfyUI command labels
    workflows/        # example workflows (ComfyUI's Templates menu)
    NexusTools-Setup/ # optional Setup & Model Manager for Windows (run NexusTools-Setup.bat where it is)
    requirements.txt
    pyproject.toml
    README.md
    LICENSE           # MIT (NexusTools' own code)
    LICENSES/         # licences of the third-party code (see License below)
    THIRD_PARTY_NOTICES.md
```

La documentation des modèles se trouve dans `web/`, seul dossier de l'extension que ComfyUI met à disposition du navigateur pour l'affichage dans l'aide.

---

## En savoir plus

- **GitHub :** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube :** [chaîne NexusTools](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ) (tutoriels)
- **Comfy Registry :** éditeur [`nexusfred`](https://registry.comfy.org/publishers/nexusfred), paquet `comfyui-nexustools`
- **Aide :** l'[Aide NexusTools](#nexustools-help) intégrée à ComfyUI, et sa page
  [Crédits et remerciements](../web/docs/guides/credits/fr_FR.md)

---

## <a id="changelog"></a>📋 Historique des versions

### 0.1.0 — Première version publique

- 23 nodes répartis en quatre catégories : Audio (9), Vidéo (7), Diarisation (3) et Outils (4), auxquels s'ajoute le bouton Clear Results.
- Audio : Load / Preview / Save Audio avec gestion des régions, Mixer à dix pistes avec égalisation, chaînes d'effets, presets et VU-mètres, et Voice Changer fonctionnant en local (Fun-CosyVoice3-0.5B-2512).
- Vidéo : Load / Save Video avec régions et Pause, Video Frame Extractor, Video Compare et chaîne de régénération Regions Generator (Beta) pour MiniMax H3.
- Diarisation : isolation des voix (Mel-Band RoFormer), diarisation des locuteurs avec quatre configurations de modèles et fonction Manual Selection.
- Aide NexusTools intégrée en huit langues et six workflows d'exemple.
- NexusTools Setup & Model Manager pour Windows (`NexusTools-Setup/NexusTools-Setup.bat`) : installation et désinstallation des modèles, gestion automatique de `extra_model_paths.yaml`, diagnostic et réparation d'ONNX Runtime, sauvegarde et restauration.

---

## Licence

Le code développé pour NexusTools est distribué sous licence MIT ([`LICENSE`](../LICENSE)). Le code provenant de projets tiers et adapté dans cette extension conserve sa licence d'origine :

- `nodes/nemotron3.py`, adapté de NVIDIA NeMo Speech et de Hugging Face Transformers, est soumis à la licence Apache 2.0 ([`LICENSES/Apache-2.0.txt`](../LICENSES/Apache-2.0.txt)).
- L'architecture Mel-Band RoFormer (`nodes/melband_roformer.py`) et le code de la fenêtre d'aide adapté de ComfyUI-Pixaroma conservent leurs mentions de licence MIT.
- Le code de `nodes/cosyvoice3_vc/upstream/` (Voice Changer) conserve les licences de ses sources : CosyVoice (Apache-2.0), Matcha-TTS, openai-whisper et x-transformers (MIT).

Les sources, mentions de droits d'auteur et adaptations sont détaillées dans [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md). Aucun poids de modèle n'est distribué avec NexusTools. La licence de chaque modèle figure sur la page qui lui est consacrée dans l'aide.

## Remerciements

Merci à Pixaroma ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)), dont l'interface et la documentation ComfyUI ont inspiré NexusTools et dont le code de la visionneuse d'aide a été adapté ; à Claude Code (Anthropic), ChatGPT / HAL (OpenAI) et Codex Desktop (OpenAI) pour leur contribution au développement de NexusTools ; ainsi qu'aux projets open source dont nous avons adapté le code : BS-RoFormer, Music-Source-Separation-Training, NVIDIA NeMo Speech, Hugging Face Transformers, CosyVoice, Matcha-TTS, openai-whisper et x-transformers.

Les crédits détaillés figurent sur la page *Crédits et remerciements* de l'aide NexusTools ([`../web/docs/guides/credits/fr_FR.md`](../web/docs/guides/credits/fr_FR.md)). Les licences du code tiers sont disponibles dans [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) et [`LICENSES/`](../LICENSES/).