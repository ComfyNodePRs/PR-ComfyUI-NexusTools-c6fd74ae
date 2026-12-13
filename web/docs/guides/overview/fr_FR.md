# Présentation de NexusTools {#nexustools-overview}

NexusTools est un ensemble de nodes ComfyUI pour l'audio et la vidéo : charger, écouter, mixer et enregistrer le son et l'image,
changer une voix, régénérer des passages d'une vidéo et séparer un enregistrement en une piste par locuteur. Cette fenêtre d'Aide
documente les nodes, les modèles dont ils ont besoin et les effets audio.

Les termes techniques sont expliqués dans le [Glossaire](#doc/guides/glossary).

## Ouvrir l'Aide {#opening-help}

- Sélectionnez un node NexusTools et cliquez sur **?** dans la barre d'outils de sélection de ComfyUI (la petite barre au-dessus du
  node sélectionné) : l'Aide s'ouvre à côté du node, sur la page de ce node. La barre n'affiche **?** que lorsque ce node est le seul
  sélectionné, et jamais quand le réglage *Show selection toolbox* de ComfyUI est désactivé.
- Appuyez sur **Alt + Shift + H**, ou lancez la commande **NexusTools Help** depuis la palette de commandes de ComfyUI. Vous pouvez
  changer ce raccourci dans les réglages Keybinding de ComfyUI (la commande s'appelle *NexusTools Help*).
- Sur un Diarization Models Loader, **Installation instructions** ouvre la page du modèle concerné.
- Ouvrir ou fermer l'Aide ne modifie jamais votre workflow et ne lance jamais de Run.

## Nodes {#nodes}

### Audio {#audio}

| Node | Ce qu'il fait |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | Charge un fichier audio, ou l'AUDIO d'un autre node, avec une waveform, des régions et les modes FULL / TRIM / MERGE. |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | Lit l'audio qu'il reçoit et le transmet, sans enregistrer de fichier, avec Pause / Continue. |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | Enregistre un clip en WAV, FLAC, MP3 ou Opus sous un nom de fichier numéroté, avec Pause / Save. |
| [Mixer](#doc/nodes/NexusTools_Mixer) | Mixe jusqu'à dix pistes en un seul résultat stéréo : régions, Level, Pan, Mute / Solo, EQ, effets, presets, indicateurs de niveau et Pause / Continue. |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | Charge un preset de Mixer ou de Voice Changer à partir d'un texte JSON, ou affiche en direct les réglages actuels de l'un d'eux et les enregistre dans un fichier. |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | Construit la chaîne d'effets d'une piste ou du master d'un Mixer, ou d'une section d'un Voice Changer. |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | Affiche le niveau d'une piste ou du master sur un VU-mètre analogique pendant la lecture. |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | Fait parler Original voice avec le timbre de New voice (CosyVoice3) : sections, Auto / Manual, Generate / Update output, LEVEL MATCH, Stereo Position. |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | Charge le modèle de conversion de voix (Fun-CosyVoice3-0.5B-2512) pour le Voice Changer. |

### Vidéo {#video}

| Node | Ce qu'il fait |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | Charge un fichier vidéo en VIDEO avec son AUDIO, avec un player et des régions ; les frames ne sont décodées qu'en cas de besoin. |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | Enregistre des frames ou une VIDEO, avec son audio, en MP4 ou MKV, avec un player et Pause / Save. |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | Prépare une génération MiniMax H3 par région de Load Video : prompt, Replace / Extend, seed, Continue. |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | Construit ce dont MiniMax H3 a besoin pour générer chaque région, à partir du region_context du Regions Generator (ref2va ou fl2va). |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | Remet les clips H3 des régions dans la sélection de Load Video et sort la vidéo et la bande son reconstruites ; garde chaque clip pour les Runs suivants. |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | Exporte en fichiers PNG des frames choisies de la source d'origine d'une vidéo, avec son propre bouton Extract : la première, la dernière, toutes, un intervalle, celle de la tête de lecture, par région. |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | Compare deux vidéos dans un lecteur synchronisé -- volet, côte à côte, superposées, en transparence, différence, A/B -- avec leur son, deux formes d'onde et un décalage temporel, puis transmet celle que vous choisissez, telle quelle. |

### Outils {#tools}

| Node | Ce qu'il fait |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | Un point de départ en secondes, pour l'entrée `start_seconds` de Load Audio ou de Load Video. |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | Une durée en secondes, pour l'entrée `duration_seconds` de Load Audio ou de Load Video. |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | Indique si les groupes que vous avez choisis sont actifs (un BOOLEAN). |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | Sort l'une de deux entrées selon que les groupes que vous avez choisis sont actifs ou non. |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | Efface tous les résultats NexusTools du workflow à l'écran, pour que le prochain Run les recalcule. |

### Diarisation {#diarization}

| Node | Ce qu'il fait |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | Charge le modèle qui sépare les voix du reste du son, pour Speaker Diarization. |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | Montre lesquels des quatre modèles de diarisation pris en charge sont installés, vous permet d'en activer un et le transmet à Speaker Diarization. |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | Sépare les voix et découpe jusqu'à quatre pistes, une par locuteur, avec un éditeur de waveform, Manual Selection et Pause / Regenerate / Continue. |

## Modèles de diarisation {#diarization-models}

NexusTools ne télécharge ni n'installe jamais de modèle. Quatre modèles de diarisation sont pris en charge (la diarisation consiste à
déterminer qui parle, et à quel moment) ; le [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) en active un.
Chacun a sa page, qui dit ce qu'il fait et donne ses noms de fichiers exacts, ses dossiers, ses sources de téléchargement et ses
paquets Python :

- Modèle A : [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modèle B : [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modèle C : [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modèle D : [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (les fichiers de B ; vous devez indiquer le nombre de locuteurs)

Speaker Diarization a aussi besoin d'un modèle de séparation : voir [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel).
Tous les modèles, avec leur lien de téléchargement et leur dossier, sont réunis sur une seule page :
[Téléchargement et installation des modèles](#doc/models/downloads).

## Effets audio {#audio-effects}

Le [FX Loader](#doc/nodes/NexusTools_FxLoader) ajoute des effets à une piste ou au master d'un Mixer, ou à une section d'un Voice
Changer. Vous les réglez dans la zone **FX** de cette tranche et vous les entendez en direct.

- Effets de mixage : [De-Plosive](#doc/guides/de_plosive), [Compressor](#doc/guides/compressor), [Limiter](#doc/guides/limiter),
  [Gate / Expander](#doc/guides/gate_expander), [Stereo Width](#doc/guides/stereo_width),
  [Saturation / Distortion](#doc/guides/saturation) et [Gain](#doc/guides/gain).
- Effets de sound design : [Tone](#doc/guides/tone), [Device](#doc/guides/device), [Noise](#doc/guides/noise),
  [Signal](#doc/guides/signal), [Radio Events](#doc/guides/radio_events), [Space](#doc/guides/space),
  [Reverse Reverb](#doc/guides/reverse_reverb), [Echo](#doc/guides/echo), [Modulation](#doc/guides/modulation),
  [Pitch Shift](#doc/guides/pitch_shift) et [Perspective](#doc/guides/perspective).
- Des combinaisons toutes prêtes de ces effets : le [catalogue Cinematic FX](#doc/guides/fx_catalogue) de presets d'usine.

## Langue {#language}

Choisissez la langue dans laquelle l'Aide s'ouvre avec *Settings > NexusTools > General > Default Help Language*. L'Aide existe en
anglais (`en_US`), français (`fr_FR`), espagnol (`es_ES`), allemand (`de_DE`), italien (`it_IT`), chinois (`zh_CN`), japonais
(`ja_JP`) et coréen (`ko_KR`) ; une page pas encore traduite s'affiche en anglais. Les noms des nodes, des entrées, des sorties et
des widgets, les identifiants de backend, les noms de fichiers et les chemins ne sont jamais traduits.

## Réglages {#settings}

NexusTools a deux sortes de réglages.

Les **réglages globaux**, dans *Settings > NexusTools*, appartiennent à votre profil utilisateur ComfyUI : ils ne sont jamais
enregistrés dans un workflow, et en modifier un ne modifie jamais un workflow. Chacun est décrit sur la page
[Réglages NexusTools](#doc/guides/settings).

| Groupe | Réglages |
| --- | --- |
| **General** | Default Help Language. |
| **Appearance** | NexusTools Default Color, Node Header Color, Node Body Color, Pause Color, Pass Color et Reset Colors to Factory Defaults. Une couleur donnée à un node lui-même est conservée. |
| **Load Audio** | Waveform Color (commune à Preview Audio et Save Audio) et sa réinitialisation, et le Default Output Mode (Standard ou Advanced) des nouveaux nodes Load Audio. |
| **Audio** | Mixer Sample Rate : 44,1, 48 (par défaut) ou 96 kHz, la fréquence d'échantillonnage à laquelle travaille chaque Mixer. |
| **Video Frame Extractor** | Default Output Directory : le dossier où exporte un node dont la Destination est vide. |
| **Regions Assembler** | Default Cache Retention (combien de temps un nouveau Regions Assembler garde un clip H3 généré après sa dernière utilisation : 48 heures par défaut) et ses heures Custom. |
| **Drag & Drop** | Le node créé quand une image, une vidéo ou un fichier audio est déposé sur une zone vide du canvas. |
| **Canvas** | Pin / Unpin : affiche (Enabled, par défaut) ou masque (Disabled) le bouton [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) de la barre d'outils de sélection. |
| **Notifications** | La façon dont un node en attente sur sa Pause vous prévient : Beep (avec son son) ou Beep Visual (avec son effet et sa couleur), ou aucun des deux. Les nodes réglés sur **Global** suivent ce réglage. |
| **Node Defaults** | Export, Import et Reset des valeurs de départ des nouveaux nodes (ce qu'écrit **Save as default**). |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults : tous les réglages globaux et toutes les valeurs par défaut de node enregistrées. Les workflows et les nodes existants ne changent pas. |

Les **réglages de node** appartiennent à un seul node et sont enregistrés avec lui dans le workflow. Sélectionnez le node et cliquez
sur ⚙ dans la barre d'outils de sélection de ComfyUI. Dans son panneau, **Save** les applique à ce node, et **Save as default** en
fait aussi les valeurs de départ de tout nouveau node de ce type ; les nodes existants gardent les leurs. Chaque page de node décrit
son panneau. Par exemple, le panneau de Speaker Diarization contient son **Regenerate Scope** (*Automatic (Group / Workflow)*,
*Full Workflow* ou *Current Group*, voir [Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope)) et sa limite
de Continue (voir [Limite du checkpoint Continue](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit)).
