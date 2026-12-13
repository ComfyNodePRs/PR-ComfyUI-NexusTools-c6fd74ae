# Speaker Diarization - NexusTools {#speaker-diarization-nexustools}

Sépare un enregistrement en une piste par locuteur, jusqu'à **quatre**, plus `vocals` (les voix seules) et `non_vocals` (tout le reste).

Servez-vous-en pour isoler la voix d'une personne, par exemple avant un [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) ou un [Mixer](#doc/nodes/NexusTools_Mixer). La diarisation consiste à déterminer qui parle, et à quel moment. Le node a besoin d'un [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) pour séparer les voix du reste du son, et d'un [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) pour distinguer les locuteurs. Son éditeur de waveform vous permet de vérifier le résultat, de l'écouter et de le corriger à la main.

![Speaker Diarization en Pause : Regenerate, Continue, Manual Selection et les waveforms des locuteurs, des voix et du hors voix](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## Connexions {#connections}

| Entrée | Ce que c'est |
| --- | --- |
| `separation_model` | Un modèle fourni par [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel). Obligatoire. |
| `diarization_models` | Le lot de modèles fourni par le Diarization Models Loader. Facultatif : inutile quand **Manual Selection** est sur ON. |
| `audio` | L'audio mixé à traiter. |
| `num_speakers` | `0` : le modèle trouve lui-même le nombre de locuteurs. `1`-`4` : vous indiquez ce nombre. |

| Sortie | Ce que c'est |
| --- | --- |
| `speaker_1` ... `speaker_4` | Une piste par locuteur, de la même durée que l'entrée : les voix dans les régions de ce locuteur, du silence partout ailleurs. Un locuteur inutilisé donne une piste silencieuse sur toute la durée. |
| `vocals` | Les voix séparées. |
| `non_vocals` | Tout le reste. |
| `segments_info` | Les régions et la façon dont elles ont été obtenues (voir [segments_info](#segments-info) plus bas). |
| `num_speakers` | Le nombre de locuteurs trouvés (en Manual Selection : le nombre de locuteurs qui ont au moins une région, `0` s'il n'y en a aucun). |

Les pistes des locuteurs sont toujours découpées dans `vocals`, jamais dans le mixage d'origine.

## Quel modèle s'exécute {#which-model-runs}

C'est le modèle activé dans le loader qui s'exécute ; le loader n'en autorise qu'un seul. Si ce modèle n'est pas prêt (absent,
incomplet ou privé de son paquet Python), le node s'arrête sur une erreur : il ne se rabat jamais discrètement sur un autre modèle.
Aucun modèle activé, plusieurs modèles activés ou aucun loader relié : l'erreur l'indique.

Le modèle D exige un `num_speakers` explicite (de 1 à 4) et ne place jamais la parole superposée (overlap) dans deux pistes : voir
[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).

Seul le modèle qui s'exécute est chargé. Les statuts sont expliqués sur la page
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status).

## Minimum Region Duration {#minimum-region-duration}

Ce réglage sert à éliminer les régions très courtes, comme une toux ou un mot isolé attribué au mauvais locuteur. Il se trouve dans
le panneau ⚙ de ce Speaker (section **Diarization**) : de 0 à 5000 ms, 0 par défaut. Après la diarisation, toute région de locuteur
plus courte que cette valeur est supprimée ; une région de cette durée exacte est conservée, et 0 conserve toutes les régions.
Aucune limite de région ne bouge, les régions voisines ne sont pas fusionnées et les chevauchements restent. Un locuteur qui n'a plus
aucune région disparaît et les locuteurs suivants remontent d'une piste (`speaker_3` devient `speaker_2`, par exemple) ;
`num_speakers` ne compte alors que les locuteurs restants, et `segments_info` le signale. La même règle vaut pour tous les modèles :
A, B, C et D.

Modifier ce réglage ne change pas la waveform affichée : cliquez sur **Save**, puis lancez Run ou Regenerate pour obtenir le nouveau
résultat. Un workflow enregistré avant l'apparition de ce réglage garde la valeur de son ancienne entrée `min_duration_on_ms`.

## Manual Selection {#manual-selection}

Avec **Manual Selection** sur ON, la diarisation est sautée : c'est vous qui dessinez les régions de chaque locuteur. Les voix sont
toujours séparées, mais aucun modèle de diarisation n'est chargé ni exécuté, si bien qu'aucun loader n'est nécessaire. Les pistes des
locuteurs sont découpées dans les voix uniquement à l'intérieur des régions que vous dessinez. `diarization_models`, `num_speakers` et
Minimum Region Duration n'ont alors aucun effet. Exception : dès qu'un autre modèle de diarisation est sélectionné, le Run suivant fait la diarisation avec lui (voir plus bas).

Passer Manual Selection sur ON garde comme point de départ les régions affichées à ce moment-là : vous corrigez un résultat
automatique au lieu de tout reprendre à zéro. **Clear Regions** vide les quatre lignes.

**Changement de modèle de diarisation.** Les régions manuelles retiennent le modèle de diarisation du résultat automatique dont elles sont parties. Tant que ce modèle reste sélectionné dans le Diarization Models Loader, un Run (Pause ou Pass) garde vos régions. Dès qu'un autre modèle est sélectionné, le Run suivant effectue la diarisation automatique avec lui, en Pause comme en Pass : vos régions ne sont remplacées que si elle réussit, et Manual Selection se désactive alors ; si elle échoue ou est interrompue, Manual Selection et vos régions restent comme elles étaient. Sélectionner un modèle ne change jamais vos régions à lui seul, et resélectionner le modèle d'origine annule le changement. Les régions dessinées sans résultat automatique, ou enregistrées par une version plus ancienne de NexusTools, ne retiennent aucun modèle : le Run les garde. **Continue** n'exécute jamais de modèle : il envoie les régions affichées. **Regenerate** effectue toujours la diarisation automatique avec le modèle sélectionné.

## Éditeur de waveform et lecture {#waveform-editor-and-playback}

Après une exécution, chaque locuteur a sa ligne, qui montre les voix avec les régions de ce locuteur par-dessus.

- **Les résultats automatiques sont en lecture seule.** Cliquez sur une région pour la sélectionner et y placer la tête de lecture ;
  survolez une région pour l'écouter en boucle.
- **Manual Selection rend les lignes modifiables :** faites glisser sur un espace vide d'une ligne pour créer une région, tirez ses
  bords pour la redimensionner, faites-la glisser par son milieu pour la déplacer, appuyez sur Suppr (Delete) pour supprimer la région
  sélectionnée, ou saisissez des valeurs Start / End exactes. Deux régions d'une même ligne ne peuvent pas se chevaucher. Après un
  clic dans l'éditeur, **Ctrl+Z** annule (**Clear Regions** compris), **Ctrl+Shift+Z** ou **Ctrl+Y** rétablit, et **Ctrl+C**,
  **Ctrl+X** et **Ctrl+V** copient, coupent et collent la région sélectionnée.
- **Play** sur une ligne lit la piste de ce locuteur depuis la tête de lecture, en boucle, jusqu'à ce que vous la mettiez en pause.
  Vous entendez toujours vos dernières modifications : inutile de relancer Run.

## Pause, Pass, Regenerate et Continue {#pause-pass-regenerate-and-continue}

Ces commandes se trouvent dans le bloc du node. Elles décident du moment où le workflow va plus loin que le Speaker ; elles ne
changent jamais ce que le node calcule.

| Commande | Ce qu'elle fait |
| --- | --- |
| **Pause** | Lors d'un Run normal, le workflow s'arrête sur ce node pour que vous puissiez vérifier et corriger. Ce qui se trouve en aval ne s'exécute pas. Le résultat est gardé pour **Continue**. |
| **Pass** | Le node se comporte comme n'importe quel autre node : le workflow passe directement. Aucun résultat n'est gardé pour Continue, et aucun n'est nécessaire. |
| **Continue** | En Pause uniquement : reprend le workflow **en aval** de ce node à partir du résultat en pause, sans réexécuter le Speaker ni rien de ce qui le précède (voir [Continue](#continue)). Le commutateur reste sur Pause. Le réglage Regenerate Scope ne l'affecte pas. En Pass, il n'est proposé qu'après une modification en Manual Selection (voir [Continue](#continue)). |
| **Regenerate** | Réexécute ce node avec ses réglages actuels, en Pause comme en Pass. Disponible uniquement quand quelque chose a changé depuis la dernière exécution réussie de ce node, y compris les interrupteurs du loader et, selon [Regenerate Scope](#regenerate-scope), ce qui se trouve en amont. Quand il ne peut pas aboutir, il vous dit pourquoi (voir plus bas). Avec Manual Selection sur ON, Regenerate désactive Manual Selection et lance la diarisation automatique. Tant qu'un résultat de Manual Selection est affiché, il reste aussi disponible sans aucun changement, pour revenir à la diarisation automatique avec le modèle sélectionné. S'il échoue ou est interrompu, Manual Selection et vos régions reviennent. |

Regenerate et Continue ne sont pas disponibles pour un Speaker placé dans un subgraph ; Pause et Pass y fonctionnent toujours.

## Regenerate Scope {#regenerate-scope}

**Regenerate Scope** décide de ce que **Regenerate** réexécute. C'est un réglage de ce Speaker, dans son panneau ⚙
(section **Regenerate**), enregistré avec le workflow (voir [Réglages](#settings)). Le modifier ne lance jamais rien.

| Valeur | Ce que fait Regenerate |
| --- | --- |
| **Automatic (Group / Workflow)** (par défaut) | Speaker hors de tout groupe : le workflow complet, comme d'habitude. Speaker dans un groupe utilisable : [Regenerate limité au groupe](#scoped-regenerate). Speaker dans un groupe inutilisable : Regenerate s'arrête avec un message. |
| **Full Workflow** | Toujours le workflow complet, de la manière habituelle, que le Speaker soit dans un groupe ou non. |
| **Current Group** | Exige un groupe utilisable autour du Speaker et un checkpoint de ce groupe. Il n'exécute jamais le workflow complet. |

Un *groupe utilisable* est un groupe qui contient le node Speaker Diarization et dont on peut déterminer la frontière (un
chemin qui sort du groupe puis y revient, par exemple, le rend inutilisable).

**NexusTools ne se rabat jamais discrètement sur le workflow complet.** Si Automatic travaille sur un groupe, ou si Current
Group est sélectionné, et que le Regenerate limité au groupe ne peut pas aboutir, NexusTools **s'arrête** : un message en donne
la raison et rien n'est mis en file d'attente. Le workflow complet ne s'exécute que si vous choisissez **Full Workflow** (ou si vous
cliquez vous-même sur Queue Prompt). Raisons les plus courantes :

| Message | Raison |
| --- | --- |
| Speaker is not inside a usable group. | Current Group est sélectionné et le Speaker n'est dans aucun groupe. |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | Groupe inutilisable : sa frontière ne peut pas être déterminée. |
| Speaker checkpoint is no longer available. Run the workflow again. | Checkpoint absent : rien n'a encore été capturé, ou la capture a disparu. |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | Frontière du groupe modifiée : les liens qui entrent dans le groupe ne sont plus ceux de la dernière exécution. |
| Scoped Regenerate currently supports AUDIO group boundaries only. | Frontière DATA non prise en charge : autre chose que de l'audio entre dans le groupe. |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | Dépendance DATA extérieure : un node en aval a besoin de données venues de l'extérieur du groupe, qui n'ont pas été capturées. |

Les autres messages suivent la même logique : relancez le workflow avec Queue Prompt, puis Regenerate.

## Regenerate limité au groupe {#scoped-regenerate}

Quand Regenerate est limité au groupe (un Speaker dans un groupe utilisable, avec Automatic ou Current Group), il ne réexécute pas
tout le workflow :

- L'**audio qui entre dans le groupe est capturé** à chaque Run normal (Queue Prompt). Regenerate réutilise cet
  audio capturé : le travail coûteux en amont du groupe (chargement, génération ou traitement de l'audio)
  n'est **pas** refait.
- Les nodes **à l'intérieur du groupe**, Speaker compris, sont recalculés avec leurs valeurs actuelles.
- Les réglages qui arrivent dans le groupe **depuis l'extérieur** (un modèle, un nombre, un interrupteur) restent à jour : si vous en
  avez modifié un, la réexécution prend la nouvelle valeur.
- **Pause :** l'exécution s'arrête au Speaker ; ce qui se trouve en aval ne s'exécute pas. **Pass :** après la réexécution, le
  workflow continue en aval du Speaker.
- Modifier uniquement les **données figées en amont** (par exemple un nouveau fichier source ou une nouvelle seed avant le groupe) ne
  rend pas le Regenerate limité au groupe disponible, puisqu'il réutiliserait de toute façon l'audio capturé. C'est Queue Prompt qui
  prend en compte ce genre de changement.
- Un **Queue Prompt** normal **renouvelle la capture** après une exécution réussie. Regenerate la laisse telle quelle : vous pouvez
  donc relancer Regenerate autant de fois que vous voulez. Après un rechargement de la page, il n'y a plus de capture : exécutez
  d'abord le workflow une fois.
- Quand quelque chose a changé mais qu'une réexécution limitée au groupe n'est pas possible, Regenerate reste disponible et un clic
  dessus vous en explique la raison.

## Continue {#continue}

Après un résultat réussi du Speaker en **Pause**, **Continue** réutilise exactement ce résultat et n'exécute que ce qui se trouve
**en aval** du Speaker. Le Speaker, les nodes qui le précèdent et toute génération audio coûteuse en amont ne sont
**pas** réexécutés. Continue réutilise le résultat en pause du Speaker même si le cache d'exécution habituel de ComfyUI n'est plus
disponible.

- **En Pause uniquement.** Un Run ou un Regenerate réussi en Pause garde le résultat pour Continue. En **Pass**, rien n'est gardé
  pour Continue : le workflow continue déjà de lui-même en aval. Une exception : en Pass, après une modification en Manual
  Selection, Continue applique les régions modifiées aux voix du dernier résultat et poursuit en aval,
  sans réexécuter le Speaker.
- **L'aval reste à jour.** Le résultat en pause du Speaker est figé, mais les nodes qui le suivent prennent leurs valeurs
  **actuelles**. Par exemple : Pause, vous modifiez un gain ou un effet après le Speaker, puis Continue : le même résultat du Speaker
  passe par le nouveau réglage.
- **Autant de fois que vous voulez.** Chaque Continue repart du même résultat en pause : vous pouvez ajuster les nodes en aval et
  relancer Continue sans exécuter le Speaker. Continue ne crée jamais de nouveau résultat du Speaker.
- **Regenerate ou Continue.** **Regenerate** recalcule le Speaker (à partir de l'entrée de son groupe quand il est limité au groupe).
  **Continue** garde le résultat en pause actuel et poursuit en aval. Un Regenerate réussi en Pause remplace
  le résultat que les Continue suivants utiliseront.

### Quand Continue n'est pas possible {#when-continue-cannot-be-used}

Continue ne réutilise qu'un résultat qui correspond toujours au Speaker. Après une modification qui changerait le résultat du
Speaker (un réglage du Speaker, un changement qui compte en amont ou à l'intérieur de son
groupe, ou un interrupteur du loader), l'ancien résultat est périmé. Lancez d'abord Regenerate (ou Run) en
Pause : c'est ce résultat-là que Continue utilisera. Une modification en Manual Selection ou un **Clear Regions** fait sur le
même audio fait exception : Continue applique directement ces régions aux voix en pause. C'est vrai aussi quand un autre modèle de diarisation a été sélectionné entre-temps : Continue envoie les régions modifiées et n'exécute pas ce modèle. Un résultat automatique avec un autre modèle sélectionné est périmé : faites d'abord Run ou Regenerate.

**NexusTools ne se rabat jamais discrètement sur une autre exécution.** Quand le résultat gardé pour Continue est absent, endommagé,
périmé, ou n'a pas été gardé à cause de la limite décrite plus bas, NexusTools **s'arrête** : un message en donne la raison et rien
n'est mis en file d'attente. Il ne réexécute ni le Speaker ni l'amont, et n'exécute pas le workflow complet.

| Message | Signification |
| --- | --- |
| No Speaker Continue checkpoint is available. | Rien n'a encore été gardé : exécutez d'abord le workflow en Pause. |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | Le résultat gardé est absent ou endommagé. |
| Speaker changed. Regenerate before Continue. | Le Speaker a changé depuis son résultat en pause. |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | L'audio dépassait la [limite du checkpoint Continue](#continue-checkpoint-limit) (ici 3 minutes). Cette limite se règle dans le panneau ⚙ de ce Speaker. |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | Un node en aval a besoin de données qui ne font pas partie du résultat gardé. |
| Nothing after Speaker to continue. | Aucun node de sortie ne se trouve en aval du Speaker. |
| Speaker preview audio is no longer available. Run the workflow again. | Continue après une modification en Manual Selection en Pass : l'audio d'aperçu du dernier résultat a disparu. |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | Continue après une modification en Manual Selection en Pass : l'audio d'aperçu est inutilisable. |

Les autres messages suivent la même logique : relancez le workflow avec Queue Prompt, puis Continue.

### Limite du checkpoint Continue {#continue-checkpoint-limit}

La limite du checkpoint Continue fixe la durée maximale d'un résultat en pause gardé pour Continue : **1 minute**,
**3 minutes** (par défaut), **5 minutes**, **10 minutes** ou **20 minutes**. C'est un réglage de ce Speaker, dans son panneau ⚙
(**Continue > Maximum audio duration**), enregistré avec le workflow (voir [Réglages](#settings)).

- Elle ne concerne **que** ce qui est gardé pour Continue. Elle ne limite pas ce que le Speaker peut traiter et ne change rien à
  Regenerate.
- Un audio plus long est traité normalement ; seul le résultat pour Continue n'est pas gardé, et Continue vous le signale.
- Une modification ne vaut que pour les exécutions **suivantes**. Exemple : un audio de 4 minutes avec la limite à 3 minutes ne garde
  aucun résultat pour Continue. Monter la limite à 5 minutes n'en ajoute pas au résultat existant : relancez Run ou Regenerate sur le
  Speaker en Pause, puis Continue.

### Après un rechargement ou un redémarrage {#after-a-reload-or-a-restart}

Le résultat gardé pour Continue est lié à la session de page en cours. Après un rechargement de la page, la réouverture du workflow ou
un redémarrage de ComfyUI, n'y comptez pas : relancez Run ou Regenerate sur le Speaker en Pause avant Continue.

## Réglages {#settings}

Sélectionnez le Speaker et cliquez sur ⚙ dans la barre d'outils de sélection de ComfyUI : **Speaker Settings** s'ouvre. Ces réglages appartiennent à **ce node** : ils sont enregistrés
avec lui dans le workflow, et un Speaker copié ou dupliqué les emporte. Deux Speakers peuvent avoir des réglages différents.

| Section | Réglages |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration), en ms. |
| **Regenerate** | [Regenerate Scope](#regenerate-scope). |
| **Continue** | **Maximum audio duration** : la [limite du checkpoint Continue](#continue-checkpoint-limit). |
| **Pause \| Pass** | **New node behavior** : un nouveau Speaker démarre-t-il en Pause ou en Pass. Cela ne compte qu'avec Save as default ; ce Speaker garde le Pause \| Pass réglé sur le node. |
| **Notifications** | La façon dont ce Speaker attire votre attention quand il s'arrête sur sa Pause : **Global** (les réglages NexusTools) ou **Custom**, le choix propre à ce node : **Beep** (avec son son) ou **Beep Visual** (avec son effet et sa couleur, ou son Alert Message pour Center Alert), l'un ou l'autre, ou aucun. |
| **Waveform** | La couleur de chaque ligne de locuteur et des waveforms voix / hors voix, la hauteur des lignes des locuteurs, des voix et du hors voix, et l'écart **Waveform Gap** entre les lignes (de 0 à 16 px). Un node trop petit pour des lignes plus hautes s'agrandit pour les contenir. |
| **Buttons** | Les couleurs de **Regenerate**, **Continue**, **Manual Selection** (quand il est activé) et **Clear Regions**. Pause et Pass prennent les couleurs Pause et Pass de NexusTools (*Settings > NexusTools > Appearance*). |

Les modifications s'affichent sur le node tant que le panneau est ouvert ; rien n'est conservé tant que vous n'enregistrez pas.

- **Save** : applique les réglages à ce Speaker. Une nouvelle valeur de Minimum Region Duration sert dès le prochain Run ou Regenerate.
- **Save as default** : enregistre sur ce Speaker, puis fait de ces réglages ceux de départ de tout **nouveau** Speaker. Les Speakers
  et workflows existants gardent les leurs. Les notifications ne font pas partie des valeurs par défaut : un nouveau Speaker utilise
  Global.
- **Reset** affiche vos valeurs par défaut enregistrées. **Factory reset** affiche les valeurs d'usine (et Pause). Les deux remettent
  Notifications sur Global. Ni l'un ni l'autre n'enregistre quoi que ce soit.
- Fermer le panneau de toute autre façon (×, Échap, un clic à l'extérieur) annule.

Les valeurs par défaut enregistrées peuvent être exportées, importées ou réinitialisées dans *Settings > NexusTools > Node Defaults*.
Un Speaker venant d'un workflow enregistré avant que les Speakers aient leurs propres réglages s'ouvre avec les réglages que cette
installation appliquait alors aux Speakers. Les réglages enregistrés par une version plus récente de NexusTools sont affichés mais ne
peuvent pas être modifiés : le panneau le signale.

![Le panneau Speaker Settings : Diarization, Regenerate, Continue, Pause | Pass, Notifications, Waveform et Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info {#segments-info}

Une description du résultat, pour les nodes ou les scripts qui la lisent. `schema_version` 1 : `num_speakers_detected`, `segments`
(chacun avec `start_sec`, `end_sec` et `speaker_index`, qui commence à 0 : 0 correspond à `speaker_1`), `notes` et `source`, qui vaut
`automatic`, `edited` (des régions modifiées et enregistrées ont remplacé le résultat automatique) ou `manual`.
