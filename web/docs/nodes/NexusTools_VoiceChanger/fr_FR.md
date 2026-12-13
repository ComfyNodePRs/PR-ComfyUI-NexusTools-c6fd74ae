# Voice Changer - NexusTools {#voice-changer-nexustools}

Fait parler une voix avec le timbre d'une autre : **Original voice** est redite avec le timbre de **New voice**, en visant à garder les mêmes mots, le même rythme et les mêmes pauses. Le résultat dépend des enregistrements et peut varier.

Utilisez-le pour remplacer la voix d'un locuteur, par exemple sur une piste issue de [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization). La conversion est faite par le modèle Fun-CosyVoice3-0.5B-2512, chargé par un [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). Le modèle tourne sur votre machine ; rien n'est téléchargé. Chaque voix a sa propre section pour la préparer avant la conversion, et la section **Master** traite la voix convertie avant qu'elle ne sorte du node.

![Voice Changer : Pause | Pass, Auto / Manual, LEVEL MATCH et les sections Master, New voice et Original voice](asset/help/nodes/voice_changer_01_main.webp)

## Disposition {#layout}

De haut en bas : les sockets du node, **Pause | Pass**, **Auto / Manual** avec deux lignes d'état (celle de la conversion, puis celle
des sorties), la rangée de boutons (**Collapse All**, **Reset All**, **Generate**, **Update output**), [LEVEL MATCH](#level-match), puis
trois sections : **Master · Converted voice**, **New voice** et **Original voice**.

Chaque section est construite comme une tranche du [Mixer](#doc/nodes/NexusTools_Mixer) : son titre ; ses boutons (**Play**,
**Loop**, **Clear**, **EQ**, **FX**, **E**, **FULL | TRIM | MERGE**, et sur le Master le bouton [Stereo Position](#stereo-position) après
**MERGE**) ; sa waveform avec ses régions, son fader **Level** et son indicateur de niveau (une section de voix a aussi un curseur
**Pan**) ; une rangée **Speed** et **Pitch** ; et ses zones EQ et FX une fois ouvertes. Le bouton **▸** d'une section la replie sur sa
ligne de titre (affichage seulement).

| Sockets | Description |
| --- | --- |
| `voice_changer_model` (entrée) | Le modèle, venant d'un [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader). |
| `new_voice` (entrée) | La voix à emprunter : son timbre est repris. |
| `original_voice` (entrée) | La voix qui parle : ses mots et son rythme sont conservés. |
| `master` (sortie) | La voix convertie après la section Master, toujours en stéréo, à la fréquence du réglage **Mixer Sample Rate**. |
| `new_voice`, `original_voice` (sorties) | Chaque voix telle que sa section la joue (Speed, Pitch, Level, régions, timeline, EQ, FX et Pan), comme les sorties de piste d'un Mixer. |
| `preset` (entrée et sortie) | Le preset Voice Changer : tout le node, Speed, Pitch, Auto / Manual et Stereo Position compris ; l'entrée accepte aussi un preset de Mixer (voir [Presets](#presets)). |
| `master_preset`, `new_voice_preset`, `original_voice_preset` (entrées et sorties) | Le preset d'une section, comme sur le Mixer (voir [Presets](#doc/nodes/NexusTools_Mixer#presets)). |
| Entrées **FX**, sorties **VU** | Le [FX Loader](#doc/nodes/NexusTools_FxLoader) (un Loader par section) et l'indicateur de niveau de chaque section, comme sur le Mixer. La zone **FX** de la section affiche un onglet par effet, les réglages de l'effet sélectionné avec ses **Profile**, **Save Profile** et **Load Profile**, et un **?** qui ouvre sa page d'Aide (voir [EQ et FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)). |

Chaque voix dure **30 secondes au maximum** (la limite du modèle) : raccourcissez une voix plus longue avec ses régions ou avec une
région de [Load Audio](#doc/nodes/NexusTools_LoadAudio).

## Generate et Update output {#generate-and-update-output}

Deux lignes d'état se trouvent sous **Auto / Manual** : la première indique où en est la conversion, la seconde ce que fera **Update output**.

- **Generate** (en Pause seulement) est un aperçu : il exécute le workflow jusqu'à ce node et affiche le résultat dans la section Master, pour que vous puissiez l'écouter. Il n'envoie rien aux nodes situés après le Voice Changer. En **Pass**, il n'y a pas de Generate : un Run convertit et livre.
- **Update output** (en Pause ou en Pass, après un Run) transmet en un clic les réglages actuels du node aux nodes situés après le Voice Changer. Il recalcule le Master, le met à jour dans le node et, quand une modification demande une nouvelle conversion par CosyVoice3, il fait lui-même cette conversion. Modifiez et mettez à jour aussi souvent que vous voulez sans relancer le workflow ; Pause | Pass reste tel que vous l'avez réglé.

**Generate n'est pas nécessaire avant Update output**, quelle que soit la modification faite dans le node : **Level**, régions, timeline, EQ, FX, Volume Envelope, **Speed** ou **Pitch** d'une section, Auto / Manual, Stereo Position ou le modèle. C'est vrai même quand la modification demande une nouvelle conversion. Generate puis Update output calcule deux fois ; Update output seul calcule une fois.

- **Pas de nouvelle conversion** : une modification dans la section Master, de Stereo Position, ou d'Auto / Manual. La conversion conservée est **réutilisée** : seul le Master est recalculé.
- **Une nouvelle conversion** : une modification de ce qu'une voix envoie au modèle (ses régions, sa timeline, son **Level**, son EQ, ses FX, son **Speed** ou son **Pitch**, en Auto comme en Manual), ou un autre modèle. Update output reconvertit de lui-même. La Volume Envelope et le Pan d'une voix ne changent que sa propre sortie : jamais de nouvelle conversion.
- Quand le node a changé depuis le dernier Generate, le Master continue d'afficher cette conversion, marquée **· last Generate**.

**Quand Generate ou un Run est nécessaire :**

- **L'audio source d'une voix a changé depuis l'exécution** : un autre fichier, ses régions dans le Load Audio, un résultat de Speaker, un interrupteur de modèle de diarisation… Update output travaille à partir de l'audio enregistré par cette exécution, il ne peut donc pas apporter le nouvel audio : il est grisé, et son infobulle ainsi que la seconde ligne d'état indiquent ce qui a changé, par exemple *Update output unavailable — New voice (Load Audio #12): regions changed since the run. Generate, then Update output.* (en Pass : *… Run the workflow again.*). En **Pause**, **Generate** apporte le nouvel audio, puis **Update output** le transmet. En **Pass**, relancez le workflow. Annuler la modification rend Update output de nouveau disponible. Les FX Loader et le Voice Changer Model Loader ne le bloquent jamais.
- **Aucune exécution n'est conservée** : le node n'a jamais été exécuté, la page a été rechargée, ou l'exécution n'a rien conservé (la ligne d'état en donne la raison). Generate (Pause) ou relancez le workflow.
- Ce qui suit le Voice Changer a aussi besoin de données d'avant lui (un résultat de Speaker, une vidéo) et cette exécution n'en a conservé aucune : la ligne d'état vous demande d'abord de relancer le workflow.
- NexusTools ne peut pas vérifier ce qu'il réutilise (la vérification a expiré ou échoué) : rien n'est envoyé et le message le dit. Réessayez.

Après un **Regenerate** de Speaker en Pass, Update output fonctionne à partir du nouveau résultat de Speaker sans nouveau Run.

**Messages d'état**

| Première ligne | Signification |
| --- | --- |
| **Not converted yet: Generate** / **…: run the workflow** | Pas encore de conversion. |
| **Converting…** / **Generating…** | Un Run ou un Generate est en cours. |
| **Converted** / **Converted (reused)** | Le Master affiché correspond aux réglages ; *(reused)* : recalculé à partir de la conversion conservée. |
| **Edited (no new conversion)** | Update output applique la modification à partir de la conversion conservée. |
| **Edited (new conversion needed)** | Update output reconvertit et applique la modification. |
| **Source changed: Generate** / **…: run the workflow** | L'audio source d'une voix a changé : voir plus haut. |
| **Out of date: Generate** / **…: run the workflow** | Update output ne peut pas l'appliquer (aucune exécution conservée, ou un Run est nécessaire) ; *(no new conversion)* : la conversion serait réutilisée. |

| Seconde ligne | Signification |
| --- | --- |
| **Update output applies the changes** | Un clic transmet les modifications. |
| **Update output converts and applies the changes** | Un clic reconvertit et transmet le résultat. |
| **Paused: Update output sends the generated Master on** / **Generated: Update output sends it on** | Le Master du node est prêt : un clic le transmet. |
| **Update output unavailable — …** | Indique ce qui a changé et quoi faire. |

Voir [Pause et Pass](#doc/nodes/NexusTools_Mixer#pause-and-pass) pour le fonctionnement de Pause, de Pass et des portes d'attente du
Mixer.

## Auto et Manual {#auto-and-manual}

- **Auto** (par défaut) aligne le volume de la voix convertie sur Original voice : un gain par région de parole, dans une plage de
  ±12 dB, en gardant les crêtes à -1 dBFS au plus. Les réglages **Level**, **Pan**, EQ, FX, Volume Envelope, **Speed** et **Pitch** de
  chaque section sont appliqués tels qu'ils sont réglés, presets et FX Loader compris : Auto verrouille seulement leurs commandes.
  Passez en Manual pour les modifier.
- **Manual** applique les mêmes traitements, sans l'alignement automatique, et vous laisse les modifier.
- Passer d'Auto à Manual ou l'inverse ne change jamais un réglage et ne demande jamais de nouvelle conversion : seul le Master est recalculé.

## Sections {#sections}

- **New voice** et **Original voice** sont traitées avant la conversion : régions et
  [FULL / TRIM / MERGE](#doc/nodes/NexusTools_Mixer#track-timeline-full-trim-merge), **Level**, EQ, FX, **Speed** et **Pitch**. Le
  modèle entend chaque voix sur un seul canal (la moyenne de ses canaux ; quand deux canaux sont en opposition de phase, l'un est d'abord
  inversé pour que la voix ne s'annule pas). Le **Pan** d'une section de voix n'agit que sur sa propre sortie, jamais sur ce qu'entend le
  modèle.
- **Master · Converted voice** traite la conversion : d'abord sa [Stereo Position](#stereo-position), puis ses régions et sa timeline,
  son EQ, ses FX et son **Level**, enfin son **Speed** et son **Pitch**.
- Les silences d'Original voice restent silencieux dans la conversion.
- **Speed** (de 0,50× à 2,00×) change la durée et garde la hauteur. **Pitch** (de -12 à +12 demi-tons) garde la durée ; il déplace aussi
  les formants (les résonances qui donnent à une voix son caractère), si bien que le caractère de la voix change lui aussi. C'est le
  **Pitch** du Master qui fixe la hauteur de la voix convertie. Si un **Speed** de New voice inférieur à 1,00× la rendait plus longue
  que 30 s, ce sont les 30 s qui contiennent le plus de parole qui sont utilisées, et la ligne d'état indique lesquelles.
- Le commutateur **Extend** d'un effet allonge de la durée de la queue la sortie et la lecture propres à New voice et à Original voice,
  comme sur le Mixer ; la voix envoyée à la conversion garde sa durée, pour que la voix convertie reste synchronisée avec Original voice.
  Sur le Master, il fonctionne comme sur le Mixer.
- **Reset All** remet les trois sections à leurs réglages d'usine, ou à ceux de leur preset connecté (avec un preset Voice Changer, son
  **Speed** et son **Pitch** aussi). Pause | Pass, Auto / Manual, Stereo Position et les connexions sont conservés.

## Volume Envelope {#volume-envelope}

New voice, Original voice et Master ont chacun leur propre **Volume Envelope** : le bouton **E** après **FX** l'ouvre juste sous la
waveform de la section. C'est l'éditeur du [Mixer](#doc/nodes/NexusTools_Mixer#volume-envelope) et il fonctionne de la même façon : la courbe et ses points,
Corner / Smooth et les poignées de Bézier, les presets, Pre-FX / Post-FX, Power, Reset, Copy / Paste, Mirror Horizontal, Fit End to Audio
et Annuler. Le bouton **E** montre un point de couleur tant que l'enveloppe change le son.

- **Le volume de la sortie seulement.** Les enveloppes de New voice et d'Original voice façonnent leur propre sortie et leur lecture,
  jamais la voix envoyée à la conversion : les modifier ne relance jamais de conversion, et la voix convertie garde son timing.
  L'enveloppe du Master façonne la voix convertie : **Update output** refait le Master sans nouvelle conversion.
- **Auto et Manual.** Comme Level, EQ et FX, les enveloppes s'appliquent dans les deux modes. En **Auto**, elles sont affichées en lecture
  seule : modifiez-les en **Manual**.
- **Temps.** Les enveloppes de New voice et d'Original voice suivent leur **source** : chaque point reste sur le même audio quels que
  soient les régions, FULL / TRIM / MERGE et Speed. Celle du Master suit la **voix convertie** que montre sa waveform, avant ses régions
  et son FULL / TRIM / MERGE ; le Speed et le Pitch du Master viennent après elle.
- **Une nouvelle conversion** d'une autre durée ne déplace jamais l'enveloppe du Master : ses points gardent leurs secondes. Audio plus
  long : le dernier niveau tient jusqu'à la fin ; audio plus court : les points après sa fin sont gardés, pas entendus.
  **Fit End to Audio** (clic droit) amène la fin à la durée de l'audio quand vous le choisissez.
- **Pre-FX / Post-FX** (Post-FX par défaut) comme sur le Mixer, modifiable pendant la lecture. Les effets qui ajoutent un bruit continu
  (Noise, Radio Tuning) suivent les régions de la section : une enveloppe Pre-FX au silence ne les arrête pas, une Post-FX si. Les queues
  d'effets (écho, réverbération, Roger Beep, Extend) continuent, au dernier niveau de la courbe en Post-FX.
- **Presets et Copy / Paste** sont partagés avec le Mixer : un preset enregistré sur n'importe quel strip du Mixer ou section du Voice
  Changer est dans toutes les listes, et une courbe copiée sur l'un se colle sur n'importe quel autre. Les deux n'apportent que la
  courbe, adaptée à la durée de la section : son Pre / Post et son Bypass restent.
- Les enveloppes sont enregistrées avec le workflow, voyagent dans les presets de section et de Voice Changer et servent au Continue.

## Stereo Position {#stereo-position}

Ce réglage se fait avec le bouton de la rangée de boutons du Master, juste après **MERGE**, ou dans les réglages **⚙** du node, section
**Master** : les deux affichent le même choix et se suivent immédiatement. Le bouton montre **deux flèches** (allumé) pour Preserve
Original et **un point** (neutre) pour Center ; un clic bascule de l'un à l'autre, et son info-bulle indique le mode actif. Le modèle
produit toujours un seul canal ; Stereo Position décide comment cette voix convertie est placée sur les deux canaux du Master.

| Choix | Effet |
| --- | --- |
| **Preserve Original** (par défaut) | La voix convertie est placée là où se trouve Original voice, à gauche ou à droite, et la suit quand elle se déplace. |
| **Center** | La voix convertie sur deux canaux identiques (double mono), comme avant l'existence de ce réglage. |

- Seule la **position** est conservée : la voix convertie n'est jamais élargie, et **la réverbération, les échos et les effets stéréo**
  d'Original voice **ne sont pas reproduits**. Rajoutez-les avec les FX du Master si vous en avez besoin.
- Une Original voice **mono** ou **double mono** (deux canaux identiques) reste au centre : rien n'est inventé.
- Le volume total reste le même, où que la voix soit placée. Une voix très décalée d'un côté est plus forte sur ce canal et plus faible
  sur l'autre, comme l'original ; une crête qui dépasserait -1 dBFS est abaissée sur les deux canaux.
- L'indicateur du Master et un [VU Meter](#doc/nodes/NexusTools_VUMeter) sur `master_vu` affichent **un seul niveau** tant que le
  Master est en double mono (le même signal sur les deux canaux), et **L** et **R** dès qu'il est stéréo : une voix placée, ou un FX
  stéréo comme une réverbération. La sortie `master` a toujours deux canaux.
- Changer Stereo Position ne relance jamais la conversion : le Master est recalculé à partir de la même conversion (**Update output** le transmet ; Generate n'est pas nécessaire).
- Le titre du Master affiche le symbole stéréo (deux cercles) quand le Master est stéréo (une conversion placée, ou un FX stéréo comme une
  réverbération), le symbole mono (un cercle) quand il est en double mono ; son info-bulle dit aussi où Stereo Position a placé la voix et pourquoi (Center, ou une Original voice mono ou double mono).
- Une voix qui saute d'un côté à l'autre y glisse en 0,15 s environ ; autour d'une pause très courte, les bords des phrases peuvent
  pencher légèrement vers le centre.

## LEVEL MATCH {#level-match}

Le panneau situé entre la rangée de boutons et le Master compare le niveau de la parole (RMS : le niveau moyen) de **New voice**,
d'**Original voice** et du **Master** livré. Il affiche **Master vs Original voice** en dB, avec leurs deux courbes de niveau dans le
temps. La mesure est faite à chaque exécution ; les changements de **Level** faits ensuite sont suivis en direct, les autres changements
la marquent **(last Generate)**.

LEVEL MATCH mesure **tous les canaux** (leur puissance moyenne) : une voix affiche donc le même niveau, où que Stereo Position la place.
**Auto** aligne le Master sur Original voice mesurée de la même façon : une voix très décalée d'un côté garde son volume.

## Presets {#presets}

- **Preset Voice Changer** : reliez `preset` à l'entrée `preset_in` d'un [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) pour
  enregistrer tout le node dans un fichier `.json`, ou la sortie `preset_out` d'un Load & Save Preset à cette entrée `preset` pour en
  charger un. Un preset chargé règle **d'un coup** les trois sections, **Speed** et **Pitch**, Auto / Manual et Stereo Position, sans
  exécution et sans conversion (**Update output** l'applique quand vous êtes prêt, en reconvertissant si besoin ; Generate en donne un aperçu). Il ne les règle qu'une fois : vos modifications restent, y
  compris après avoir enregistré puis rouvert le workflow, jusqu'à l'arrivée d'un autre preset. L'entrée de preset propre à une section a
  la priorité pour cette section.
- **Un preset de Mixer** sur `preset` (le `preset` d'un Mixer, un fichier de preset général) ne règle que les trois sections : **Speed**,
  **Pitch**, Auto / Manual et Stereo Position restent tels qu'ils sont réglés ici, et un message le signale à la connexion et quand une
  exécution règle les sections.
- **⚙ Settings → Presets → Complete Voice Changer** enregistre et charge ce même preset Voice Changer sous forme de fichier ; un ancien
  fichier de preset complet (un preset de Mixer) se charge toujours, sans **Speed**, **Pitch**, Auto / Manual ni Stereo Position.
- Un preset ne contient jamais ni audio, ni modèle, ni conversion, ni Pause | Pass, ni réglages d'affichage.

## Réglages {#settings}

Le **⚙** du node ouvre **Voice Changer Settings** : **Workflow** (Pause ou Pass), **Master** ([Stereo Position](#stereo-position)),
**Waveforms** (hauteur et couleurs), **Buttons** (couleurs), **Section Visibility** (les sections qui s'ouvrent repliées), **Presets**
(Load JSON / Save JSON) et **Notifications**. Rien ne change avant **Save** ; **Factory reset** affiche les réglages d'usine
(Stereo Position : Preserve Original). **Save as default** fait aussi de sa Stereo Position celle avec laquelle démarre chaque nouveau
Voice Changer ; un workflow enregistré garde toujours la sienne.

![Le panneau Voice Changer Settings : Master, Waveforms, Buttons, Section visibility, Presets et Notifications](asset/help/nodes/voice_changer_02_settings.webp)
