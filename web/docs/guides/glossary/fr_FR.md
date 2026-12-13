# Glossaire {#glossary}

Les termes techniques employés dans NexusTools et dans son Aide, regroupés par domaine. Les noms affichés dans l'interface (nodes,
entrées, boutons, options) sont écrits tels que ComfyUI les affiche.

## ComfyUI et workflows {#comfyui-and-workflows}

- **Node** : un bloc d'un workflow. Il reçoit des valeurs sur ses entrées, fait une seule tâche et fournit le résultat sur ses
  sorties.
- **Custom node** : un node qui n'est pas fourni avec ComfyUI lui-même ; NexusTools est un pack de custom nodes.
- **Workflow** : un graphe de nodes reliés, enregistré dans un fichier JSON et exécuté d'un seul tenant.
- **Canvas** : la zone de ComfyUI où les nodes et les liens du workflow sont affichés et modifiés.
- **Socket (entrée / sortie)** : un point de connexion sur un node. Un lien relie une sortie à une entrée du même type, par exemple
  AUDIO vers AUDIO.
- **Widget** : une commande dessinée sur un node (un nombre, une liste, un champ de texte) qui règle directement l'une de ses valeurs.
- **Barre d'outils de sélection** (selection toolbox) : la petite barre que ComfyUI affiche au-dessus du node sélectionné.
  NexusTools y ajoute son **?** (l'Aide) et son **⚙** (les réglages du node).
- **Groupe** (group) : un cadre autour de plusieurs nodes sur le canvas. Un groupe peut être passé en mute ou en bypass d'un seul
  coup ; le node [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) de NexusTools lit cet état.
- **Mute / Bypass** : des modes de node de ComfyUI. Un node en mute ne s'exécute pas ; un node en bypass laisse passer ses entrées
  telles quelles.
- **Subgraph** : un groupe de nodes réunis en un seul node, que l'on peut ouvrir pour en modifier l'intérieur.
- **Exécution (Run, file d'attente)** : l'envoi du workflow à ComfyUI pour qu'il soit exécuté ; les exécutions attendent leur tour
  dans la file d'attente (queue).
- **Pause / Pass** : le commutateur de certains nodes NexusTools. **Pause** arrête le workflow sur ce node pour que vous puissiez
  vérifier ou corriger le résultat avant que la suite s'exécute ; **Pass** laisse le workflow passer directement.
- **Continue** : après une Pause, exécute ce qui suit le node en pause, en réutilisant son résultat au lieu de le recalculer.
- **Regenerate** : un bouton qui réexécute un node NexusTools avec ses réglages actuels, par exemple après que vous en avez modifié
  un.
- **Preset** : un ensemble de réglages enregistré que l'on peut recharger, comme un preset Track ou Master du Mixer (un fichier
  JSON).
- **Dossier de modèles** : un dossier où ComfyUI cherche les fichiers de modèle, comme `ComfyUI/models/diarization` ; d'autres
  dossiers peuvent être déclarés dans `extra_model_paths.yaml`.

## Audio et mixage {#audio-and-mixing}

- **Signal audio** : le son lui-même, une suite d'échantillons dans le temps.
- **Waveform** : le dessin d'un signal audio dans le temps, qui sert à le voir et à le modifier. Elle représente le signal ; elle
  n'est pas le signal.
- **Échantillon** (sample) : une valeur d'un signal audio à un instant donné. **Fréquence d'échantillonnage** (sample rate) : le
  nombre d'échantillons par seconde, par exemple 48 kHz.
- **Canal** (channel) : un flux d'un signal audio : le mono a un canal, la stéréo en a deux (gauche et droite).
- **Piste** (track) : une source audio sur une console de mixage, avec ses propres réglages. Une piste peut être mono ou stéréo :
  une piste n'est pas un canal.
- **Tranche** (channel strip) : la colonne d'une console qui commande une piste ou le master : son niveau, son panoramique, son EQ,
  ses effets et son indicateur de niveau.
- **Master** : la tranche où toutes les pistes s'additionnent pour former le mixage stéréo final.
- **Niveau / Gain** : la force d'un signal, en décibels. Monter le gain rend le son plus fort, le baisser le rend plus faible.
- **dB / dBFS** : les décibels mesurent des rapports de niveau ; le dBFS mesure un niveau numérique par rapport à la pleine
  échelle, où 0 dBFS est le niveau le plus élevé qu'un échantillon puisse atteindre.
- **Crête** (peak) : le niveau le plus élevé qu'atteint un signal. **Écrêtage** (clipping) : ce qui se produit quand un signal
  dépasse 0 dBFS et que ses sommets sont coupés net, une distorsion audible.
- **Indicateur de niveau / VU-mètre** (meter) : un affichage du niveau. Un crête-mètre suit chaque crête ; un VU-mètre affiche un
  niveau moyenné, plus proche du volume que vous percevez.
- **Panoramique** (pan) : la place d'un son entre les enceintes gauche et droite.
- **EQ (égaliseur)** : monte ou baisse des bandes de fréquences choisies pour changer le timbre d'un son.
- **Effet (FX) / Chaîne d'effets** (FX chain) : un traitement appliqué au son, comme un compresseur ; une chaîne d'effets est une
  suite de plusieurs effets dans un ordre défini.
- **Seuil** (threshold) : le niveau à partir duquel un effet comme un compresseur ou un gate commence à agir.
- **Compression** : la baisse des passages forts au-dessus d'un seuil, pour rendre le niveau plus régulier.
- **Limiteur** (limiter) : un compresseur énergique qui maintient le niveau sous un plafond.
- **Gate / Expandeur** : baisse les passages faibles sous un seuil, comme le bruit de fond entre les mots.
- **Réverbération** (reverb) : les innombrables réflexions qui donnent l'impression qu'un son se trouve dans une pièce, une salle
  ou une grotte.
- **Wet / Dry** : le son traité (wet) et le son d'origine, sec (dry) ; le dosage des deux dans un effet règle la force avec laquelle
  on l'entend.
- **Bypass (effet)** : un effet désactivé qui reste dans sa chaîne ; le son le traverse sans changement.
- **Région** : une partie de la timeline d'un fichier audio, dessinée sur sa waveform, qu'un node garde, lit ou modifie.
- **Timeline** : l'axe du temps d'un son ou d'une vidéo, de son début à sa fin.
- **FULL / TRIM / MERGE** : la façon dont NexusTools place les régions sur la timeline de la sortie : FULL garde toute la timeline,
  en silence hors des régions ; TRIM garde de la première région à la dernière ; MERGE recolle les régions bout à bout.
- **Tête de lecture** (playhead) : le repère de la position de lecture sur une timeline.
- **Boucle** (loop) : la lecture répétée d'un passage.
- **Monitoring** : l'écoute du son pendant que vous travaillez dessus, avant une exécution ou sans exécution, comme l'écoute en
  temps réel du Mixer.

## Vidéo et post-production {#video-and-post-production}

- **Frame** : une image fixe d'une vidéo.
- **Fréquence d'images (FPS)** (frame rate) : le nombre de frames qu'une vidéo affiche par seconde. Ce n'est pas la fréquence
  d'échantillonnage de l'audio.
- **CFR / VFR** : fréquence d'images constante (chaque frame dure le même temps) et fréquence d'images variable (la durée des
  frames varie, comme dans beaucoup d'enregistrements faits au téléphone).
- **Codec** : la méthode qui compresse la vidéo ou l'audio, comme H.264, H.265 ou AAC.
- **Conteneur** (container) : le format de fichier qui contient les flux, comme MP4 ou MKV. Un même conteneur peut contenir des
  codecs différents.
- **Encodage / Réencodage** (encode / re-encode) : la compression avec un codec ; le réencodage décode puis compresse de nouveau,
  alors qu'une copie garde les données d'origine telles quelles.
- **Clip** : un morceau de vidéo ou d'audio placé sur une timeline, issu d'un seul fichier.
- **Points d'entrée / de sortie** (in / out points) : l'endroit où une sélection commence et finit dans une source, comme la
  fenêtre `start_seconds` et `duration_seconds` de Load Audio et Load Video.
- **Recadrage** (crop) : la suppression des bords d'une image pour en changer la forme, sans la déformer.

## Diarisation et modèles d'IA {#speaker-diarization-and-ai-models}

- **Diarisation** (speaker diarization) : déterminer qui parle, et à quel moment, dans un enregistrement, et attribuer chaque
  passage de parole à un locuteur.
- **Locuteur** (speaker) : une personne qui parle dans un enregistrement.
- **Segmentation** : le découpage d'un enregistrement en passages de parole, la première étape de la diarisation.
- **Overlap (parole superposée)** : les moments où deux locuteurs parlent en même temps.
- **Embedding (empreinte vocale)** : une liste de nombres qui décrit une voix, comme une empreinte digitale, et sert à distinguer
  les voix entre elles.
- **Centroïde** (centroid) : une voix de référence par locuteur, construite à partir des embeddings de ce locuteur ; le modèle D
  (ERes2Net Fixed Centroids) attribue chaque instant de parole au plus proche.
- **Séparation de sources** (source separation) : la décomposition d'un mixage en ses éléments, comme les voix et tout le reste. Ce
  n'est pas de la diarisation : la séparation fournit `vocals` et `non_vocals`, la diarisation distingue les locuteurs.
- **Modèle / Checkpoint** : le fichier qui contient les poids d'un modèle d'IA entraîné, comme un fichier `.safetensors`, `.nemo`
  ou `.onnx`. À ne pas confondre avec un checkpoint Continue : le résultat en pause que NexusTools garde pour **Continue**.
- **ONNX / Runtime** : ONNX est un format de modèle portable ; un runtime, comme `onnxruntime`, est le paquet Python qui
  l'exécute.

Voir aussi : [Présentation de NexusTools](#doc/guides/overview), [Téléchargement et installation des modèles](#doc/models/downloads).
