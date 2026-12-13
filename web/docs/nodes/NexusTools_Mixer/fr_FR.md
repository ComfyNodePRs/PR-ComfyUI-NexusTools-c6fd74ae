# Mixer - NexusTools {#mixer-nexustools}

Mixe jusqu'à dix pistes audio en un seul résultat stéréo, comme une petite console de mixage dans ComfyUI.

Utilisez-le pour régler le niveau (**Level**) et le panoramique (**Pan**) de chaque piste, couper ou isoler des pistes, ne garder que certains passages grâce aux régions, travailler le son avec un EQ graphique et une chaîne d'effets, et écouter en direct avant de lancer l'exécution. Presets, indicateurs de niveau et Pause sont intégrés. Le Mixer ne normalise ni ne limite jamais l'audio : les niveaux que vous réglez sont ceux que vous obtenez.

## Disposition {#layout}

Le titre de chaque tranche donne son nom, un symbole pour ses canaux et sa fréquence d'échantillonnage quand ils sont connus, par
exemple **Track 1 · 48 kHz** (le Master est toujours stéréo, à la fréquence du réglage [Mixer Sample Rate](#sample-rate)). La ligne sous
chaque waveform affiche le **Start** et le **End** de la région sélectionnée (tapez une valeur et appuyez sur Entrée pour l'appliquer),
l'audio (par exemple **Mono · 48 kHz · Src: 31.00 s**) et la durée que donne son mode FULL / TRIM / MERGE (par exemple
**TRIM: 12.00 s**). Le compteur de la rangée de boutons indique la position de la tête de lecture.

![Le Mixer : la rangée Pause | Pass, la tranche Master et deux pistes avec leurs waveforms, régions, faders et indicateurs de niveau](asset/help/nodes/nexustools_mixer_01_main.webp)

De haut en bas : les sockets du node, **Pause | Pass**, la rangée avec [Collapse All](#collapse), [Reset All](#reset-all), la ligne d'état et **Continue**, la
tranche **Master** (le bus, à part des pistes), puis **Track 1** à **Track 10**.

Chaque tranche a son titre ; ses boutons **Play**, **Loop** (l'icône de répétition), **Loop to Master** (sur une piste : l'icône de répétition entre deux barres), **Clear** (l'icône de gomme), **EQ**, **FX** et
**FULL | TRIM | MERGE** (une piste a aussi **M**, **S** et son interrupteur marche / arrêt) ; sa waveform, avec à sa droite un fader
vertical **Level** et un indicateur de niveau (et, pour une piste, son [Pan](#pan) sous le Level) ; et, une fois ouvertes, ses zones EQ
et FX sous la waveform.

| Sockets | Description |
| --- | --- |
| `track_1` ... `track_10` (entrées) | L'audio de chaque piste. |
| `master`, `track_1` ... `track_10` (sorties) | Le mixage stéréo, et chaque piste telle que le Mixer l'entend (voir [Pistes](#tracks)). |
| `preset` (entrée et sortie) | Un preset complet du Mixer (voir [Presets](#presets)). |
| `master_preset`, `track_N_preset` (entrées et sorties) | Le preset d'une tranche. |
| Entrées **FX** : `track_1_fx` ... `track_10_fx`, `master_fx` | Le [FX Loader](#doc/nodes/NexusTools_FxLoader) de chaque tranche (voir [EQ et FX](#eq-and-fx)). |
| Sorties **VU** : `track_1_vu` ... `track_10_vu`, `master_vu` | L'indicateur de niveau de chaque tranche, pour un [VU Meter](#doc/nodes/NexusTools_VUMeter) (voir [Sorties VU](#vu-outputs)). |

Les sockets audio ainsi que l'entrée et la sortie **preset** complètes forment les rangées de sockets propres au node, en haut de
celui-ci. L'entrée **FX** de chaque tranche se trouve à l'extrémité gauche de sa rangée de boutons et sa sortie **VU** à l'extrémité
droite, étiquetées **FX** et **VU**. Sur le canvas classique, le socket de preset de chaque tranche (**master_preset**,
**track_N_preset**) se trouve sur la ligne de titre de cette tranche ; avec Nodes 2.0, les sockets de preset restent dans la liste des
sockets du node : d'abord les sockets audio et le preset complet, puis les presets des tranches.

## Pistes {#tracks}

- **track_1** est présente dès le départ. La relier fait apparaître **track_2**, relier celle-ci fait apparaître **track_3**, et ainsi
  de suite jusqu'à **track_10**. Une piste reliée reste toujours affichée, avec toutes les pistes qui la précèdent, et retirer un lien
  ne décale jamais une autre piste : track_3 reste Track 3. Une piste affichée sans audio relié ne montre que son titre et ses sockets.
  Les dix pistes fonctionnent toutes de la même façon ; avec beaucoup de pistes, le node est simplement plus haut.
- Les sorties **track_1** à **track_10** donnent chaque piste telle que le Mixer l'entend : à son niveau, silencieuse en dehors de ses
  régions, sur sa propre timeline **FULL / TRIM / MERGE**, après son EQ et ses FX (et son Pan pour une piste stéréo), et entièrement
  silencieuse quand la piste est désactivée. Chacune garde ses propres canaux (une piste mono reste mono) et ses clips, à la fréquence du
  réglage [Mixer Sample Rate](#sample-rate). La sortie d'une piste sans audio relié est un silence aussi long que le **master**, avec les
  clips et les canaux du master : un node qui la lit s'exécute quand même, et rien n'en arrive dans le master.
- **master** est toujours présente et toujours **stéréo**. Chaque piste activée y entre telle qu'elle sort (Level, régions, son propre
  FULL / TRIM / MERGE, EQ, FX, Pan) : une piste **mono** placée selon son [Pan](#pan) (au centre, elle joue des deux côtés environ 3 dB
  plus bas, pour sonner aussi fort qu'avant), une piste **stéréo** telle quelle. Les pistes sont additionnées depuis le début (une piste
  plus courte est complétée par du silence), puis la timeline du Master (**FULL / TRIM / MERGE**), l'EQ et les FX du Master et le
  **Master Level** sont appliqués. Le mixage n'est **ni normalisé, ni limité, ni écrêté** : des pistes fortes peuvent dépasser la pleine
  échelle (le niveau maximal de l'audio numérique).
- Chaque piste doit être mono ou stéréo et avoir le même nombre de clips : sinon, le Mixer indique quelle piste diffère. Les fréquences
  d'échantillonnage des pistes peuvent différer ([Fréquence d'échantillonnage](#sample-rate)).

## Fréquence d'échantillonnage {#sample-rate}

Chaque Mixer travaille à une seule fréquence d'échantillonnage : celle du réglage **Mixer Sample Rate** des réglages NexusTools
(**NexusTools > Audio** : 44,1 kHz, **48 kHz** par défaut, ou 96 kHz). Une piste à une autre fréquence est convertie automatiquement à
son entrée dans le Mixer, avant son niveau, ses régions, son EQ et ses FX : des pistes à des fréquences différentes se mixent donc
ensemble. Les sorties **track_N** et **master** sont à la fréquence du réglage Mixer Sample Rate. Les nodes placés avant le Mixer, comme
Load Audio, gardent leur audio à sa propre fréquence.

- En direct, c'est le navigateur qui convertit les pistes ; une exécution utilise un convertisseur de haute qualité. Les deux
  conservent le calage et la hauteur de chaque piste ; seuls les tout derniers bits des échantillons peuvent différer.
- Changer le réglage arrête la lecture du Mixer ; le Play et l'exécution suivants utilisent la nouvelle fréquence. Un Mixer en attente
  de Continue garde l'audio de son exécution : après un changement de fréquence, relancez le workflow.
- 96 kHz demande plus de CPU et de mémoire, en direct comme à l'exécution.
- C'est votre réglage, pas celui du workflow : il n'est jamais enregistré dans un workflow ni dans un preset. Un workflow ouvert par
  quelqu'un dont le réglage est à 96 kHz s'exécute à 96 kHz chez lui.
- Le titre d'une piste affiche la fréquence d'origine de sa source ; celui du Master affiche la fréquence du réglage Mixer Sample Rate.

## Waveforms {#waveforms}

La waveform d'une piste s'affiche avant toute exécution quand son audio est réellement connu :

- depuis un **Load Audio - NexusTools** qui lit un fichier, la waveform est ce qu'il fournit : ses régions avec son FULL / TRIM / MERGE,
  ou la région unique que forment ses `start_seconds` / `duration_seconds` quand leurs valeurs sont connues (un Start Seconds, un
  Duration Seconds ou un Float constant) ;
- depuis un autre node de chargement de fichier, comme le Load Audio natif de ComfyUI, le fichier entier.

Changer ce fichier, cette sélection ou cette valeur la met à jour. Un audio calculé par d'autres nodes, ou une valeur de timing calculée
par un autre node, n'est connu qu'une fois le workflow exécuté : sa waveform apparaît après l'exécution. Après une exécution, chaque
piste affiche l'audio qu'elle a réellement reçu, tant que sa source est celle de cette exécution (pour un Load Audio : le même fichier,
les mêmes régions, le même mode et les mêmes entrées de timing ; un changement en amont du node qui calcule une valeur de timing n'est
pas vu avant l'exécution suivante). Tant que le Mixer attend en Pause, il affiche l'audio de l'exécution en pause. Après un
rechargement de la page, les waveforms de la dernière exécution reviennent tant que ComfyUI conserve les fichiers temporaires de cette
exécution.

**Last Run** : quand vous mettez en file un Run qui apporte un nouvel audio au Mixer (le Mixer s'y exécute, ou un node placé avant lui,
comme le Generate d'un Voice Changer ou un node qui se met en pause avant le Mixer), chaque piste qui affiche l'audio d'une exécution est
atténuée et marquée **Last Run** (le Master aussi, tant qu'il mixe une telle piste) jusqu'à ce que le Mixer lui-même reçoive l'audio de
ce Run. C'est l'audio de l'exécution précédente, gardé comme repère ; une piste qui affiche sa source connue n'est jamais marquée. Un Run
qui n'atteint pas le Mixer (il se met en pause avant lui, ou échoue) laisse la marque.

Le **Master** est une **écoute en temps réel** du mixage (monitoring) : il lit les pistes affichées, mixées dans le navigateur avec les
mêmes règles que l'exécution (Level, régions, FULL / TRIM / MERGE, EQ, FX et Pan de chaque piste, passage du mono à la stéréo,
complément par du silence, somme, puis FULL / TRIM / MERGE, EQ, FX et Level du Master ; jamais normalisé ni limité). Bougez un fader ou
modifiez une région pendant que le Master joue : vous l'entendez aussitôt, et la lecture se poursuit au même moment de la musique. Rien
ne se recharge, aucune exécution n'est nécessaire. Sa waveform est ce mixage avant le FULL / TRIM / MERGE du Master, dessiné à l'échelle
(la pleine hauteur correspond à la pleine échelle) au niveau du Master Level ; elle est redessinée un instant après un changement, sans
interrompre le son. Il lui faut des pistes mono ou stéréo : sinon, le Master en donne la raison et ne joue rien, et l'exécution refuse le
mixage. Cette écoute sert à entendre et à visualiser : les sorties viennent toujours de l'exécution, et lui correspondent.

Si une exécution échoue dans le Mixer, sa ligne d'état (sous Pause | Pass) affiche **Last run failed** avec la raison ; les tranches
gardent ce qu'elles affichaient auparavant.

La souris sur une waveform :

- Un **clic** arrête une tranche en lecture là où elle en est. Sur une tranche arrêtée, il lance la lecture jusqu'à la fin de l'audio
  (avec **Loop**, toute la waveform en boucle) : depuis la tête de lecture s'il n'y a pas de région ou si la tête de lecture est déjà dans
  une région ; sinon depuis le début de la région cliquée, ou de la première. Le clic agit un cinquième de seconde plus tard, pour qu'un
  double-clic ne lance pas la lecture.
- La tête de lecture ne se déplace qu'avec son **triangle** : faites-le glisser, la ligne suit et vous entendez l'audio là où elle passe.
  L'endroit où vous relâchez devient la nouvelle position de la tête de lecture ; une tranche en lecture continue à partir de là.
- Un mouvement de plus de **5 pixels** est un glisser, pas un clic : dans un espace vide, il dessine une région ; à l'intérieur d'une
  région, il la déplace ; sur un bord, il la redimensionne. Chaque tranche, **Master** compris, peut avoir autant de régions que vous
  voulez. Une région dessinée, déplacée ou redimensionnée s'arrête à ses voisines : les régions ne se chevauchent jamais et ne sont
  jamais fusionnées (deux régions peuvent se toucher).
- Appuyer sur une région la **sélectionne** (elle s'éclaircit un peu) ; **Delete** ou **Backspace** la supprime alors (seule la
  waveform reçoit la touche, jamais le node).
- Un **double-clic** ne fait rien : il ne supprime aucune région, ne déplace rien, et aucun de ses deux clics ne lance ni n'arrête la
  lecture.
- Le bouton **Clear** (la gomme) supprime toutes les régions de sa tranche, et rien d'autre : les régions des autres tranches, la tête
  de lecture, la lecture, Loop, FULL / TRIM / MERGE, le Level et l'interrupteur restent tels quels.

Le bouton **Play** ne fait pas la même chose qu'un clic : il lit la sortie de la tranche dans son propre mode. En **FULL**, Play lit de
la tête de lecture jusqu'à la fin, quelles que soient les régions, et **Loop** boucle toute la timeline. En **TRIM** ou **MERGE**, Play
lit **du début de la première région à la fin de la dernière**, où que soit la tête de lecture : une fois, ou en boucle avec **Loop**.
Une piste lit **sa sortie** : en FULL et en TRIM, les vides entre ses régions restent silencieux ; en MERGE, ses régions s'enchaînent
sans vide (voir [Timeline de la piste](#track-timeline-full-trim-merge)). Appuyer de nouveau sur Play met en pause. Une seule tranche
joue à la fois : Play sur n'importe quelle tranche, Master compris, arrête toutes les autres (y compris une tranche en boucle, qui ne
repart pas).

**Les régions d'une piste délimitent les passages où elle est active.** Sans **aucune région**, toute la piste est active. Avec **une
ou plusieurs régions**, seuls les passages qu'elles contiennent s'entendent : en dehors de toute région, la piste est silencieuse (dans
sa sortie, dans le Master et quand vous lisez la piste), et les vides entre les régions restent des vides. À l'intérieur, la piste joue
à sa place : rien n'est ramené au début, raccourci ni recollé. Supprimer toutes les régions rend la piste entière. Les bords des régions
se calent sur l'échantillon le plus proche, comme dans Load Audio. Les régions du **Master** agissent sur le mixage (voir
[Timeline du Master](#master-timeline-full-trim-merge)).

## Timeline de la piste : FULL / TRIM / MERGE {#track-timeline-full-trim-merge}

Chaque piste a son propre **FULL | TRIM | MERGE** (FULL pour une nouvelle piste). Il façonne la **sortie** de cette piste : ce que
donne **track_N**, ce que la piste lit et ce qu'elle apporte au Master. Sa waveform ne change pas : elle reste la **source**, sur
laquelle vous dessinez et modifiez les régions. Par exemple, avec des régions à 8-12 s, 20-26 s et 40-43 s :

- **FULL** : les régions restent à leur place sur la timeline de la source, avec du silence autour (la sortie a la durée de la source).
- **TRIM** : seuls le temps avant la première région et le temps après la dernière disparaissent. La sortie est le passage de 8 à 43 s
  de la source, ramené à 0 : 35 s, avec les silences de 12 à 20 s et de 26 à 40 s toujours là.
- **MERGE** : les régions bout à bout, dans leur ordre dans la source, sans vide : 4 + 6 + 3 = 13 s.

Sans région, TRIM et MERGE équivalent à FULL. Une piste en TRIM ou en MERGE dont les régions ne contiennent aucun échantillon arrête
l'exécution avec un message clair.

TRIM et MERGE décalent cette piste par rapport aux autres : dans l'exemple, MERGE place la 8e seconde de la source à 0 s. C'est le
montage : rien ne réaligne les pistes. Pendant qu'une piste joue, sa tête de lecture montre le moment de la **source** qui est lu : en
MERGE, elle saute de la fin d'une région au début de la suivante. Un clic dans une région démarre à cette région (en MERGE, à sa place
dans la sortie recollée). Changer le mode d'une piste pendant que le Master joue garde cette piste au même moment de sa source (un
moment que MERGE supprime passe à la région suivante ; s'il n'en reste aucune, la piste est silencieuse à partir de là), et le Master
continue.

## Même source sur plusieurs pistes {#same-source-on-several-tracks}

La même sortie audio ne peut pas alimenter deux pistes : la nouvelle connexion est refusée, la première reste, et le Mixer indique quelle
piste l'a déjà. Seule compte la même sortie exacte (un Reroute intermédiaire n'y change rien) : une autre sortie du même node, ou un
autre node de chargement du même fichier, est une source différente et est acceptée.

## Interrupteur de piste {#track-switch}

Le petit interrupteur à l'extrémité droite des boutons de chaque piste est **vert** quand la piste est activée et **rouge** quand elle
est désactivée. Une piste désactivée est silencieuse : elle quitte le Master (vous l'entendez aussitôt, même pendant que le Master joue),
sa sortie **track_N** est un silence de même durée, de même fréquence d'échantillonnage, avec les mêmes canaux et clips (et de la durée
de son propre FULL / TRIM / MERGE), et la lire sur sa propre tranche ne donne aussi que du silence. Elle ne compte pas pour le FULL, le
TRIM ou le MERGE du Master. Rien n'est perdu : sa waveform, ses régions, son Level et son preset restent tels quels, et la réactiver les
rend. Un Run dont toutes les pistes reliées sont désactivées s'arrête avec un message clair, de même qu'un Run sans aucune piste
reliée.

## Mute et Solo {#mute-and-solo}

**M** (Mute) et **S** (Solo), dans les boutons de chaque piste, décident uniquement de ce qu'entend le **Master**. La sortie **track_N**
d'une piste et la lecture sur sa propre tranche ne changent jamais avec eux (c'est le rôle de l'interrupteur de piste).

- **Mute** : la piste est exclue du Master.
- **Solo** : dès qu'une piste **activée** est en solo, le Master n'entend que les pistes en solo. Plusieurs pistes en solo s'entendent
  ensemble.
- Mute l'emporte : une piste en solo qui est aussi en mute est silencieuse, et les autres pistes restent exclues. Le Master est alors
  silencieux ; il ne se rabat pas sur elles.
- Solo sur une piste désactivée, ou dont l'audio n'est pas relié, ne filtre rien.

Les deux s'entendent aussitôt, même pendant que le Master joue, et la waveform du Master suit. Ils ne modifient jamais la durée **FULL**
du Master (celle de la plus longue piste activée) : la tête de lecture et les régions du Master restent donc en place. En **TRIM** et en
**MERGE** sans région du Master, seules les pistes que le Master entend déterminent les passages conservés. Quand le Master n'entend
aucune piste, il donne du silence sur la durée FULL, dans tous les modes.

## Timeline du Master : FULL / TRIM / MERGE {#master-timeline-full-trim-merge}

**FULL | TRIM | MERGE**, dans les boutons du Master, choisit la timeline du Master (FULL pour un nouveau Mixer), indépendamment de celles
des pistes. Il travaille sur les pistes **telles qu'elles sortent** de leur propre FULL / TRIM / MERGE : une piste en MERGE compte de 0
à la fin de sa sortie recollée, jamais à ses temps dans la source. La waveform du Master montre toujours tout ce **mixage**, de 0 à la
fin de la plus longue sortie de piste **activée**, quel que soit son mode.

Le Master peut avoir ses propres **régions**, dessinées sur sa waveform. Elles suivent les mêmes règles que celles d'une piste, mais sur
le mixage :

- **FULL** : tout le mixage, silencieux en dehors des régions du Master.
- **TRIM** : du début de la première région du Master à la fin de la dernière, ramené à 0 ; les vides entre elles restent silencieux.
- **MERGE** : seulement les régions du Master, bout à bout (deux régions qui se touchent forment un seul morceau).

Une région du Master qui dépasse la fin du mixage y est coupée. En TRIM ou en MERGE, des régions qui ne contiennent rien du mixage
arrêtent l'exécution en en donnant la raison (le Master l'affiche aussi).

**Sans région du Master**, TRIM et MERGE gardent ce que les pistes rendent **actif** : une piste est active à l'intérieur de ses régions,
ou sur toute sa durée si elle n'a pas de région ; les pistes désactivées ne comptent jamais.

- **FULL** : le Master va de 0 à la fin de la plus longue sortie de piste **activée**. Les régions des pistes ne font que rendre
  silencieux : elles ne le raccourcissent pas.
- **TRIM** : seul le temps inutilisé au début et à la fin disparaît. Le Master va du premier au dernier moment où une piste qu'il entend
  (Mute / Solo) est active, et ce moment devient son 0. Le silence entre les passages actifs est **conservé**.
- **MERGE** : seuls les passages actifs sont conservés, **bout à bout** : les vides où aucune piste qu'il entend n'est active sont
  **supprimés**. Des passages de plusieurs pistes qui se chevauchent ou se touchent comptent comme un seul passage (rien n'est joué deux
  fois).

Un exemple, les deux pistes en FULL : Track 1 avec des régions à 5-10 s et 20-25 s, Track 2 avec des régions à 8-15 s et 30-35 s.
Ensemble, elles sont actives de 5 à 15 s, de 20 à 25 s et de 30 à 35 s.

- FULL : les pistes entières, depuis 0.
- TRIM : de 5 à 35 s, soit 30 s ; les silences de 15 à 20 s et de 25 à 30 s sont toujours là.
- MERGE : 5-15 s, puis 20-25 s, puis 30-35 s, bout à bout : 20 s. Les 0-10 s du Master sont les 5-15 s de la musique, ses 10-15 s
  les 20-25 s, ses 15-20 s les 30-35 s.

Les mêmes pistes avec Track 1 en **MERGE** (10 s : ses 5-10 s puis ses 20-25 s) et Track 2 en **TRIM** (ses 8 à 35 s : 27 s, active de
0 à 7 s et de 22 à 27 s) : le Master en FULL dure 27 s (et non 40) ; en TRIM, 27 s aussi (il y a quelque chose d'actif de 0 à 27 s) ;
en MERGE, il garde 0-10 s et 22-27 s : 15 s.

Le mode et les régions du Master changent aussi bien ce que vous entendez que la durée du Master et la sortie **master** de la
prochaine exécution ; les sorties **track_N** suivent leur propre piste, jamais le mode ni les régions du Master. Chaque EQ, chaîne
d'effets et Level n'est appliqué qu'une fois. Pendant que le Master joue, la tête de lecture de chaque piste suit le moment de la source
qui est lu, et saute là où le MERGE du Master ou le TRIM / MERGE de la piste elle-même écarte quelque chose.

La waveform, les régions et la tête de lecture du Master portent sur le mixage : changer le mode du Master n'en déplace aucune. Une
modification de piste qui déplace le mixage (une région dessinée, déplacée, redimensionnée ou supprimée, une piste activée ou
désactivée, une autre source, le FULL / TRIM / MERGE d'une piste) laisse les régions du Master à leur place sur le mixage : vérifiez-les
après un tel changement. Un Master en lecture continue au même moment de la musique (un moment qui n'est plus conservé passe au début du
passage conservé suivant ; après le dernier, la lecture s'arrête à la fin). Quand la timeline d'une piste a bougé (son mode, le début
d'un TRIM, une région de MERGE allongée ou raccourcie), le Master suit l'audio de **cette piste**. Loop reste tel quel.

**Les workflows et presets enregistrés avant les régions du Master** (schéma 10 et antérieurs) peuvent contenir une région du Master
qui choisissait seulement ce que lisait Play. Elle reste exactement cela, une **région de lecture**, dessinée en pâle sur la waveform du
Master : Play et Loop la lisent, et la sortie **master** est la même qu'avant. Dessiner une région du Master la remplace par des régions
du nouveau type ; **Clear** la supprime.

## Master Duration {#master-duration}

Le menu **Duration**, au bout de la ligne Speed et Pitch du Master, choisit ce qui fixe la longueur du mix :

- **Auto (Longest)** (par défaut) : la plus longue piste activée, comme décrit plus haut.
- **Track 1** à **Track 10** : le mix dure exactement autant que cette piste telle qu'elle entre dans le mix : sa Speed, son FULL /
  TRIM / MERGE et, quand un de ses effets a **Extend Duration** activé, la traîne laissée à ses effets. Les pistes plus longues sont
  coupées là, les plus courtes complétées par du silence.

Exemple : Track 1 une voix de 10 s, Track 2 un bruitage de 40 s, Track 3 une musique de 25 s, **Duration** sur **Track 1** : le mix dure
10 s ; le bruitage et la musique ne s'entendent que pendant ces 10 s, et s'arrêtent là.

Seules les pistes dont l'audio est connecté et qui n'utilisent pas Loop to Master peuvent être choisies (seules celles-ci sont listées, avec leur propre numéro). Mute,
Solo et l'interrupteur de piste ne la changent jamais. Si la piste choisie perd son audio, le menu revient à **Auto (Longest)**. La piste
choisie ne peut pas activer Loop to Master (le message dit pourquoi) ; un preset qui règle les deux désactive la boucle.

Les pistes elles-mêmes ne sont jamais coupées : leurs formes d'onde, régions, réglages, leur propre lecture et les sorties **track_N**
restent complètes. La forme d'onde, la lecture, la tête de lecture et la sortie **master** du Master utilisent la nouvelle longueur. Les
régions du Master gardent leurs valeurs : leur partie dans le mix est utilisée, et elles reviennent entières quand le mix s'allonge. En
TRIM ou MERGE, des régions du Master entièrement après la fin ne contiennent rien et arrêtent le run avec la raison (en FULL, le mix y
est silencieux). FULL / TRIM / MERGE, Volume Envelope, EQ, FX (avec leur Extend Duration), Speed et Pitch du Master viennent après :
la Speed du Master et une traîne Extend peuvent encore changer la longueur finale.

Le choix est enregistré avec le workflow et voyage dans les presets Mixer et Master (un preset sans lui : **Auto (Longest)**) ; Reset All
le remet sur Auto.

## Level {#level}

Le fader vertical à droite de chaque waveform règle le **Level** de la tranche en dB, de -60,0 à +12,0 dB par pas de 0,1 dB (0,0 dB
par défaut). Le champ en dessous affiche la valeur et accepte une saisie ; une valeur hors plage y est ramenée. Un double-clic sur le
fader le remet à 0,0 dB.

Le Level est un simple changement de volume. -60 dB est très faible, mais pas silencieux ; +12 dB multiplie l'amplitude par quatre et
peut dépasser la pleine échelle (rien ne le limite). Le Level d'une **piste** change la sortie de cette piste et sa part dans le master ;
le Level du **Master** ne change que la sortie master. Vous entendez un changement de Level aussitôt, sans exécuter le workflow, même
pendant que le Master joue. Le Level est enregistré avec le workflow et voyage dans les presets ; Continue utilise les Levels et les
régions tels qu'ils sont au moment où vous appuyez dessus.

## Pan {#pan}

Chaque piste a un curseur **Pan** sous son champ Level : de -1,00 (gauche) à +1,00 (droite) en passant par 0 (le centre, marqué d'un
repère), par pas de 0,01. Sa valeur s'affiche dans son info-bulle ; un double-clic le ramène au centre. Le Master n'a pas de Pan.

- Une piste **stéréo** est panoramiquée dans sa propre sortie **track_N**, puis entre telle quelle dans le master. Au centre, rien ne
  change.
- Une piste **mono** garde son unique canal dans **track_N** : son Pan décide seulement de sa place dans le master (au centre, elle joue
  des deux côtés avec le même volume perçu).

Le Pan s'entend aussitôt, même pendant que le Master joue, et l'exécution applique le même panoramique que le navigateur. Il intervient
après l'EQ et les FX de la piste. Le Pan est enregistré avec le workflow et voyage dans les presets de piste.

## Speed et Pitch {#speed-and-pitch}

Chaque tranche, Master compris, a une rangée **Speed** et **Pitch** sous sa ligne d'informations, avec les mêmes commandes, les mêmes
plages et le même traitement que le Voice Changer. Chacun est un curseur avec son champ ; un double-clic sur le curseur le remet à sa
valeur par défaut. Pendant qu'une tranche joue, chaque changement s'entend aussitôt, au fil du glissement.

- **Speed** : de 0,50× à 2,00× par pas de 0,01, **1,00×** par défaut. Plus rapide ou plus lent, à hauteur constante.
- **Pitch** : de -12 à +12 demi-tons par pas de 0,1, **0** par défaut. Plus aigu ou plus grave, à durée constante. Les formants (les
  résonances qui donnent à une voix son caractère) suivent la hauteur : le caractère d'une voix change donc lui aussi.

Une valeur tapée hors de sa plage est refusée (le champ passe au rouge) : rien n'est jamais ramené d'office dans la plage.

Le **Speed** et le **Pitch** **d'une piste** agissent **d'abord sur toute sa source** ; viennent ensuite son Level, ses régions, son
FULL / TRIM / MERGE, son EQ, ses FX et son Pan. Sa waveform montre cette source modifiée (sa durée divisée par Speed), avec ses régions
là où elles tombent ; ses champs **Start** / **End**, sa ligne d'informations et sa tête de lecture sont dans ce temps-là. Les régions
sont enregistrées en secondes de la source : remettre Speed à 1,00× redonne exactement les mêmes bornes. Pendant que vous faites glisser
le Speed d'une piste, vous l'entendez aussitôt ; sa waveform, ses régions et sa position suivent quand vous relâchez le curseur.

Le **Speed** et le **Pitch** **du Master** agissent sur le mixage après son FULL / TRIM / MERGE et ses régions, avant son EQ, ses FX et
son Level : tout le mixage plus rapide ou plus lent, plus aigu ou plus grave. Sa waveform et ses régions restent celles du mixage ;
leurs temps s'affichent divisés par son Speed, et ses régions sont enregistrées dans le temps propre du mixage (1,00× redonne les mêmes
bornes). La sortie d'une piste n'a jamais le Speed ni le Pitch du Master. Sur le Master, une piste joue à son propre Speed multiplié par
celui du Master : de 0,25× à 4,00× au total, toujours autorisé.

La lecture en direct et l'exécution utilisent la même méthode, mais pas les mêmes échantillons : elles sonnent de la même façon, sans être
identiques. En direct, à une vitesse combinée supérieure à 1×, les fréquences les plus aiguës sont perdues (au-dessus de 12 kHz à 2×,
de 6 kHz à 4×, à 48 kHz) ; l'exécution les garde. En direct, Speed et Pitch ajoutent de 40 à 200 ms entre Play et le son ; la tête de
lecture suit ce que vous entendez. À 1,00× et 0 sur toutes les tranches, le Mixer joue exactement comme sans eux, et les workflows et
presets enregistrés avant leur arrivée jouent exactement comme avant. Speed et Pitch sont enregistrés avec le workflow, voyagent dans
les presets et sont utilisés par Continue.

## Loop to Master {#loop-to-master}

Chaque piste a un bouton **Loop to Master** à droite de **Loop** (l'icône de répétition entre deux barres). Les deux sont
indépendants et peuvent être activés ensemble :

- **Loop** (la boucle de lecture) ne fait que répéter ce que vous écoutez ; l'exécution n'est pas modifiée.
- **Loop to Master** modifie la piste elle-même : sa région est répétée jusqu'à la fin du Master, à l'écoute comme à l'exécution (sa
  sortie de piste aussi). Usages typiques : une ambiance, un fond musical, un moteur ou une machine, une foule, tout son répétitif.

**Le panneau.** Le bouton ouvre ou ferme le panneau **Loop to Master** de la piste, sous Speed et Pitch, séparé par un trait comme
l'éditeur d'enveloppe de volume. Afficher le panneau et activer la boucle sont deux choses distinctes : le bouton **Power** du panneau
active ou désactive la boucle, son **Reset** (la gomme) remet Start Offset et Phase Offset à 0 s et Crossfade à 10 ms (l'état actif ou
non, la région et le reste de la piste ne changent pas), son **Close** masque le panneau sans toucher à la boucle. La toute première
ouverture du panneau d'une piste qui peut boucler active la boucle ; ensuite, ouvrir ou fermer le panneau ne la change jamais. Panneau
fermé, le bouton affiche un point de couleur tant que la boucle est active. Plusieurs panneaux peuvent être ouverts en même temps, à côté
des éditeurs d'enveloppe de volume.

Chaque réglage a un curseur et un champ. Faites glisser le curseur (la valeur s'applique quand vous le relâchez : une seule étape
d'annulation) ou tapez une valeur : Entrée l'applique, Échap rétablit le champ, Haut / Bas la déplacent d'un pas (dix avec Maj).

**Ce qu'il faut.** L'audio de la piste, le mode **TRIM** et **exactement une région** : c'est cette région qui se répète. FULL, MERGE,
TRIM sans région ou avec plusieurs régions sont refusés : *Loop to Master requires TRIM mode with exactly one region.* Il faut aussi une
autre piste activée, qui ne boucle pas, pour fixer la durée : *Loop to Master requires at least one non-looping track to define the
Master duration.* Si une boucle active devient impossible (autre mode, région ajoutée ou supprimée, dernière autre piste désactivée ou
déconnectée), elle se désactive et le message en donne la raison. Vos régions ne sont jamais modifiées, et ses valeurs sont gardées pour
la prochaine activation. La désactiver reste toujours possible.

**La durée du Master** qu'elle remplit est celle de la plus longue piste activée qui ne boucle pas, telle qu'elle entre dans le mixage :
son Speed, son FULL / TRIM / MERGE et, quand l'un de ses effets a **Extend Duration** activé, toute la traîne laissée à ses effets pour
s'éteindre. Mute et Solo ne la changent jamais, et une piste en boucle ne la fixe jamais. L'écoute, la forme d'onde du Master et
l'exécution utilisent la même durée. Les régions, le FULL / TRIM / MERGE et le Speed / Pitch du Master viennent après, comme pour toute
piste.

Quand le menu **Duration** du Master désigne une piste, c'est la longueur de cette piste qui fait la durée du Master (voir Master
Duration).

- **Start Offset** (secondes, 0 par défaut) : où commencent les répétitions sur le temps du Master ; avant, la piste est silencieuse. Son
  curseur va de 0 à la durée du Master ; une valeur plus longue est ramenée à celle-ci.
- **Phase Offset** (secondes, 0 par défaut) : où la première répétition commence dans la région. À 1 s, elle joue depuis 1 s dans la
  région jusqu'à sa fin, puis reprend à son début. Aucun silence n'est ajouté. La valeur se mesure sur la région telle qu'elle sonne au
  Speed de la piste. Son curseur couvre une répétition ; une valeur plus longue peut être tapée et elle est gardée : elle repart du
  début, et la note à côté du champ indique la position utilisée.
- **Crossfade** (millisecondes, 10 par défaut, de 0 à 100) : un fondu enchaîné fait passer la fin de chaque répétition dans le début de
  la suivante, pour que les raccords ne claquent pas ; à 0, elles s'enchaînent bout à bout. Le fondu fait se chevaucher les deux
  répétitions : chacune commence donc d'autant plus tôt. Il vaut au plus la moitié de la région (la note indique la valeur utilisée quand
  cette limite s'applique).

La dernière répétition est coupée exactement à la fin du Master : une boucle de 3 s dans un Master de 14 s joue quatre répétitions
entières et 2 s de la cinquième.

Le **Speed et le Pitch** de la piste s'appliquent d'abord à la région ; elle se répète telle qu'elle sonne alors. Son **enveloppe de
volume** se répète avec la région : chaque répétition reçoit la partie de la courbe qui lui correspond (en Pre-FX comme en Post-FX), et
à un raccord les deux parties se fondent comme le son. Son **EQ et ses FX** traitent une seule fois toute la piste répétée, sans
redémarrer à chaque raccord : échos, réverbérations, modulations et transmissions radio se poursuivent d'une répétition à l'autre, et un
bruit ajouté comme Static joue du Start Offset jusqu'à la fin, silence compris dans la région. Ce que les effets de la piste font encore
résonner à la fin du Master s'éteint en 10 ms ; les effets du Master gardent leur Extend Duration.

La forme d'onde de la piste reste son audio d'origine, avec sa région ; pendant la lecture, sa tête de lecture tourne dans la région. La
forme d'onde du Master montre la piste répétée. Play, Stop, un clic ou le triangle n'importe où sur le Master et la boucle de lecture
fonctionnent comme pour toute piste. Loop to Master et ses valeurs sont enregistrés avec le workflow et voyagent dans les presets de
piste (un preset qui n'en contient pas laisse la boucle désactivée) ; Reset All et la réinitialisation d'une piste la désactivent.

## Volume Envelope {#volume-envelope}

Chaque strip, Master compris, a un bouton **E** après **FX**. Il ouvre la **Volume Envelope** du strip juste sous sa waveform : le
volume du strip au fil du temps, sur le même axe de temps que la waveform. Fermer l'éditeur laisse l'enveloppe active. Ouvert ou fermé,
le bouton **E** montre un point de couleur dès que l'enveloppe change le son (allumée et pas plate).

L'échelle est celle d'un fader : **+12 dB** en haut, **0 dB** sur la ligne plus claire (par défaut : une ligne plate qui ne change
rien), de la place autour des gains courants, et le vrai silence numérique (**-∞**) en bas.

- **Clic sur la courbe** : un point à cet endroit ; la courbe garde sa forme.
- **Glisser un point** : son temps et son gain. Le premier et le dernier point restent au début et à la fin (seul leur gain bouge) et
  ne peuvent pas être supprimés ; les points ne se croisent jamais.
- **Double clic sur un point** : Corner (lignes droites) ou Smooth (une courbe avec deux poignées de Bézier, visibles sur le point
  sélectionné).
- **Glisser une poignée** : la forme de la courbe. Une poignée reste dans son segment et dans l'échelle : la courbe ne revient jamais en
  arrière dans le temps et ne dépasse jamais +12 dB.
- **Clic droit sur un point** : supprimé. **Clic droit ailleurs** : Copy Envelope, Paste Envelope, Mirror Horizontal (la courbe
  inversée dans le temps) et, quand la durée de l'audio diffère de celle de l'enveloppe, Fit End to Audio.
- Survoler ou glisser un point affiche son temps et son gain ; un clic ailleurs désélectionne ; Suppr supprime le point sélectionné.
  Les touches pressées là n'atteignent jamais ComfyUI (les raccourcis Ctrl / Cmd comme Annuler, si). Pas de réglage à la molette.

Un glisser est dessiné aussitôt et enregistré au relâchement : une étape d'Annuler par modification.

La barre d'outils sous la courbe :

- **Preset** : les presets par défaut (Flat, Fade In, Fade Out, Fade In / Out, Duck, Swell, Linear Fade In, Linear Fade Out, Pulse) et
  les vôtres. Un preset est tracé sur toute la durée du strip, en proportion, et devient une courbe librement modifiable. La liste
  affiche **Custom** pour une courbe qui ne correspond à aucun preset et **\<preset\> · Modified** dès que vous en modifiez un.
- **Pre-FX / Post-FX** : le pictogramme indique l'ordre (courbe → FX, ou FX → courbe) ; il se change aussi pendant la lecture. Pre-FX avant l'EQ et les FX du strip ; **Post-FX** (par défaut) après ses FX, pour qu'elle façonne aussi
  leurs queues, calée sur ce qu'ils sortent (leur latence est suivie).
- **Power** : allumée, ou Bypass (la courbe est gardée, pas appliquée).
- **Reset** (gomme) : une courbe plate à 0 dB. Aucun preset n'est supprimé.
- **Save** (disquette) : la courbe comme nouveau preset personnel, ou Update du preset personnel dont elle vient. Un nom déjà utilisé
  est refusé : rien n'est jamais remplacé sans Update.
- **Delete** (corbeille) : le preset personnel affiché, après confirmation. Les presets par défaut ne peuvent pas être supprimés.

Vos presets sont enregistrés dans les données utilisateur de ComfyUI (`nexustools/envelope_presets`), à part des presets EQ et FX. Ils
ne contiennent que la courbe, ses temps en proportion de la durée (jamais Bypass ni Pre / Post) : ils s'adaptent à n'importe quel strip
de n'importe quelle durée. Copy / Paste fonctionne de la même façon entre toutes les pistes et le Master.

**Temps.** L'enveloppe d'une piste suit sa **source** : chaque point reste sur le même audio quels que soient ses régions, son
FULL / TRIM / MERGE (chaque morceau gardé garde sa propre partie de la courbe) et son Speed (à 2.00×, un point à 6 s de la source
s'entend à 3 s) ; Pitch ne la déplace pas. L'enveloppe du Master suit le **mix** que montre sa waveform, avant ses régions et son
FULL / TRIM / MERGE, et son Speed comme celle d'une piste.

**Un autre audio** ne déplace jamais une enveloppe modifiée : ses points gardent leurs secondes. Audio plus long : la courbe garde son
dernier niveau jusqu'à la fin (en pointillés). Audio plus court : les points après sa fin sont gardés mais pas entendus (le graphe
l'indique). **Fit End to Audio** (clic droit) amène la fin à la durée de l'audio quand vous le choisissez.

L'enveloppe est un gain à part : Level, Pan, Mute et Solo fonctionnent comme avant (une piste en Mute reste muette), chaque canal reçoit
le même gain et l'équilibre stéréo est conservé. Une enveloppe plate ou en Bypass laisse le son exactement tel quel. La waveform du
Master inclut les enveloppes des pistes ; la lecture en direct et le run appliquent la même courbe. L'enveloppe est enregistrée avec le
workflow, voyage dans les presets de piste, de Master et de Mixer, et sert au Continue.

## Indicateurs de niveau {#meters}

À côté de chaque fader, un fin indicateur de niveau bouge pendant que cette tranche est entendue dans la lecture du node : la barre
indique le **RMS** (le niveau moyen), le trait le **Peak** (l'échantillon le plus fort), de -60 dBFS (en bas, affiché aussi pour le
silence) à 0 dBFS (la pleine échelle, en haut ; le trait passe au rouge à 0 dBFS et au-delà). Son info-bulle donne les deux valeurs en
dBFS. Le Peak est le plus grand échantillon de l'un ou l'autre canal ; le RMS porte sur tous les échantillons des deux canaux (une piste
mono compte de la même façon des deux côtés). L'indicateur d'une **piste** montre la piste elle-même (son Level, ses régions, son
FULL / TRIM / MERGE, son EQ, ses FX, le Pan d'une piste stéréo, son interrupteur) et continue de bouger quand un Mute ou le Solo d'une
autre piste l'exclut du master. L'indicateur du **Master** montre exactement ce que joue le master, au niveau du Master Level. Les
indicateurs ne font qu'écouter : ils ne changent rien à ce que vous entendez, n'exécutent rien, n'enregistrent rien, et reviennent au
repos quand la lecture s'arrête.

### Sorties VU {#vu-outputs}

La sortie **VU** de chaque tranche (`track_1_vu` ... `track_10_vu`, `master_vu`) alimente un [VU Meter](#doc/nodes/NexusTools_VUMeter) :
un affichage analogique à aiguille de l'indicateur de niveau de cette tranche. Elle ne transporte aucun audio : le VU Meter bouge pendant
que le Mixer joue cette tranche, et il ne s'exécute pas quand vous lancez le workflow.

## EQ et FX {#eq-and-fx}

![L'EQ ouvert d'une piste : Enabled, Reset, Preamp et les dix bandes de 31 Hz à 16 kHz](asset/help/nodes/nexustools_fx_eq_01_main.webp)

**EQ** et **FX** ouvrent une zone sous la waveform de cette tranche (chaque tranche séparément ; les deux zones peuvent être ouvertes
en même temps). Leur état ouvert ou fermé est enregistré avec le workflow, jamais dans un preset ; ouvrir l'EQ ne l'active pas.

L'EQ est un égaliseur graphique : **Enabled** (désactivé par défaut), **Reset** (tous les curseurs ramenés à 0,0 dB, Enabled inchangé),
un **Preamp** et dix bandes, de 31 Hz à 16 kHz, espacées d'une octave, chacune de -12 à +12 dB (un double-clic sur un curseur le remet à
0,0 dB ; sa valeur s'affiche dans son info-bulle). L'EQ d'une piste s'entend dans sa sortie `track_N` et dans sa part du master ; l'EQ
du Master ne s'applique qu'au master, après la timeline du master et avant le Master Level. Désactivé, ou avec tous les curseurs à
0,0 dB, il ne traite rien. L'EQ fait partie des réglages de la tranche et de ses presets.

**FX** affiche les effets du [FX Loader](#doc/nodes/NexusTools_FxLoader) relié à l'entrée **FX** de la tranche, et les réglages de
l'effet sélectionné (par exemple [De-Plosive](#doc/guides/de_plosive)). Sans Loader, la zone affiche **No FX Loader connected** ; avec
un Loader vide, **No FX**. Le Loader contient la chaîne (quels effets, dans quel ordre, ON / OFF), et les réglages que vous modifiez ici
y sont stockés. Tant que le Mixer attend en Pause, les FX que vous modifiez ici sont ceux que Continue exécute. Les FX d'une piste
passent après son EQ et avant son Pan ; ceux du Master, après le Master EQ et avant le Master Level. Un FX Loader pilote une seule
tranche.

- **Un onglet par effet**, dans l'ordre de traitement : le nom de l'effet, ou son icône quand les noms ne tiennent pas dans la rangée.
  L'onglet d'un effet en bypass est grisé. Cliquez sur un onglet pour afficher ses réglages.
- L'onglet d'un effet seul a un bord gauche bleu. Les modules d'un preset d'usine sont encadrés ensemble en orange ; le cadre passe au
  rouge dès que le preset a été modifié (voir les [marques de couleur](#doc/nodes/NexusTools_FxLoader#colored-marks) du FX Loader).
- **Glissez un onglet, ou le cadre d'un preset, pour réorganiser la chaîne**, comme sur le FX Loader : un cadre déplace tout le preset,
  l'onglet d'un module ne se déplace qu'à l'intérieur de son cadre.
- À droite de la rangée d'onglets : le nom du preset de chaîne d'où vient la chaîne du Loader (en vert, ou en rouge avec
  **· Modified**) ; un badge **PRESET** quand les FX affichés sont ceux d'un preset connecté, en lecture seule (tels que sa dernière
  exécution les a joués, jusqu'à ce que l'exécution suivante les écrive dans le FX Loader de la tranche) ; et un **?** qui ouvre la page
  d'Aide de l'effet sélectionné.
- Sous les onglets : les commandes de l'effet sélectionné, avec ses **Profile**, **Save Profile** et **Load Profile** (voir
  [Presets FX](#fx-presets)). Chaque modification s'entend en direct.

### Commandes des FX {#fx-controls}

- **Curseurs** : faites glisser un curseur pour modifier un réglage. Vous entendez le changement tout de suite, pendant que vous
  glissez ; il est enregistré quand vous relâchez le curseur (une seule étape d'annulation).
- **Champs de valeur** : la case à côté de chaque curseur affiche la valeur exacte. Cliquez dessus, tapez une nouvelle valeur, avec ou
  sans unité (`-12`, `-12 dB`, `1.2k`, `1.2 kHz`, `50%`, `Off`), puis appuyez sur **Entrée**. **Échap**, ou un clic ailleurs, annule.
  Une valeur que le réglage ne peut pas prendre (hors de sa plage, ou qui n'est pas un nombre) est refusée : la case devient rouge et
  rien ne change. Les boutons **▲** et **▼**, ou les touches **Haut** et **Bas** dans la case, passent au cran suivant ou précédent du
  curseur. La molette de la souris ne change jamais une valeur : elle continue de déplacer le canevas de ComfyUI.
- **Commandes grisées** : un réglage sans effet avec les réglages actuels (par exemple **Res. Gain** quand **Res. Freq** est sur Off, ou
  les commandes que le **Type** choisi n'utilise pas) est grisé et verrouillé, à sa place habituelle. Sa valeur est conservée, et il
  fonctionne de nouveau dès que le réglage dont il dépend est réactivé.
- **Simple / Advanced** : Device, Radio Events, Space, Reverse Reverb et Perspective ont beaucoup de réglages. **Simple** affiche les
  réglages essentiels, **Advanced** les affiche tous. Cela ne change que l'affichage : un réglage masqué garde sa valeur et reste
  appliqué. Un point sur **Advanced** signale qu'un réglage masqué n'est pas à la valeur Default de l'effet (son infobulle le nomme). Le
  choix est mémorisé pour chaque effet, dans ce navigateur.
- **Hauteur** : la zone est aussi haute que l'exige l'effet le plus grand de la chaîne dans son mode actuel ; elle ne change donc pas
  quand vous changez d'onglet ou de valeur. Elle change quand vous ajoutez ou retirez un effet, passez de Simple à Advanced, ou
  redimensionnez le nœud.
- **Après la fin de l'audio**, les effets continuent de résonner comme lors d'une exécution : répétitions d'écho, réverbération,
  résonance d'un filtre, copie retardée d'une modulation, sons de fin de Radio Events. Avec **Extend** sur On, la lecture continue
  jusqu'à leur fin ; avec Extend sur Off, elle s'arrête à la fin de la timeline.

### Presets FX {#fx-presets}

Chaque effet doté d'un Profile (tous les effets sauf Gain) a **Save Profile** et **Load Profile** à côté de ses réglages. Ils n'agissent
que sur l'effet de l'onglet sélectionné, et seulement sur ses propres réglages.

- **Profile** liste les profils d'usine de l'effet, puis les profils que vous avez enregistrés. En choisir un applique ses réglages à
  l'effet. Dès que vous touchez une commande, il affiche **"\<name\> · Modified"** (le profil d'où viennent les réglages), ou **Custom**.
- **Save Profile → Save to `<effect>` profile list…** (par exemple *Save to De-Plosive profile list…*) enregistre les réglages actuels
  sous un nom. Ce nom apparaît ensuite dans la liste **Profile** de cet effet, après les profils d'usine, dans tous les workflows et après
  un redémarrage. Un nom déjà pris est refusé : choisissez-en un autre.
- **Save Profile → Save as file…** les télécharge sous forme de fichier JSON portable, `FX_<name>_<NNN>.json` (NNN : le dernier numéro
  exporté plus un).
- **Load Profile** lit un tel fichier et applique ses réglages à l'effet sélectionné. Un fichier créé pour un autre effet est refusé. Un
  fichier chargé n'est pas ajouté à la liste : utilisez pour cela **Save to … profile list**.

Un profil ne contient que les réglages de cet effet. Enregistrer ne change jamais le son ; choisir un Profile ou charger un fichier est
une modification de l'effet sélectionné dans le FX Loader de la tranche, comme une autre. Pour conserver toute la chaîne (ses effets,
ses presets, leur ordre et leurs réglages), utilisez le bouton **Save Chain** du FX Loader
([Save Chain et My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Presets {#presets}

Un preset ne contient que des réglages, jamais d'audio : pour chaque piste, ses régions, son interrupteur, Mute, Solo, Pan et son propre
FULL / TRIM / MERGE ; pour le Master, ses régions et son FULL / TRIM / MERGE ; pour chaque tranche, Loop, Level, Speed, Pitch, l'EQ et la
chaîne d'effets. Le format de preset actuel est `schema_version` 11. Il en existe trois types, et chaque socket n'accepte que le bon :

- **preset** (entrée et sortie) : le Mixer complet, le master et les dix pistes. L'entrée accepte aussi un preset de Voice Changer : sa
  section New voice règle Track 1, son Original voice Track 2 et son Master le master. Ses Speed, Pitch, Auto / Manual et Stereo Position
  ne sont pas appliqués, et un message l'indique.
- **track_1_preset** à **track_10_preset** : une piste. Un preset de piste convient à n'importe quelle piste.
- **master_preset** : le master.

Un preset connecté **initialise** une tranche ; il ne la verrouille jamais. Un **track_N_preset** ou un **master_preset** règle sa
propre tranche ; un **preset** complet règle chaque tranche qui n'a pas de preset propre.

- Un preset connu avant toute exécution, venant d'un **Load & Save Preset - NexusTools** dont le JSON est valide, règle la tranche
  aussitôt.
- Tout autre preset n'est connu qu'au moment où une exécution le reçoit. Jusque-là, la tranche est en lecture seule et affiche ce que la
  dernière exécution a utilisé (une modification serait écrasée). L'exécution règle la tranche, le signale, et la tranche devient
  modifiable à partir de là.

Modifiez ensuite librement la tranche : EQ, régions, FULL / TRIM / MERGE, Level, Pan, Speed, Pitch, Mute / Solo, Loop, et ses FX dans
le FX Loader. Relancer avec le **même** preset conserve vos modifications, et ce sont elles que l'exécution utilise. Un preset dont le
contenu **change réellement** règle de nouveau la tranche. Déconnecter le preset laisse la tranche telle quelle ; relier une tranche à un
autre preset encore inconnu la met en lecture seule jusqu'à l'exécution suivante. Les sorties de preset donnent les réglages que
l'exécution a utilisés. Tant que le Mixer attend en Pause, les presets de cette exécution restent tels qu'ils étaient : ce sont vos
modifications en Pause que Continue utilise.

Un preset d'un autre type, d'une version inconnue ou contenant un champ inconnu est refusé avec sa raison, de même que des régions de
piste qui se chevauchent (des régions enregistrées dans le désordre sont remises dans l'ordre chronologique). Les presets plus anciens
(schémas 1 à 10) sont toujours lus, avec le sens qu'ils avaient :

- les presets de la première version (sans Level) reçoivent 0,0 dB ;
- les presets enregistrés avant l'interrupteur de piste et FULL / TRIM ont toutes les pistes activées et en FULL ;
- les presets à une région par piste reçoivent une liste contenant cette région ;
- les presets enregistrés avant que les pistes aient leur propre mode ont toutes les pistes en FULL ;
- les presets et workflows enregistrés quand le Mixer avait quatre pistes gardent exactement ces quatre pistes ; les pistes 5 à 10
  démarrent comme de nouvelles pistes ;
- dans les presets enregistrés avant Mute et Solo, les deux sont désactivés ; avant le Pan, les pistes sont au centre ; avant l'EQ de
  piste, il est désactivé ; avant les FX, il n'y en a aucun ;
- l'ancien EQ trois bandes du Master devient l'EQ graphique le plus proche ;
- une région du Master de schéma 10 ou antérieur devient sa région de lecture (voir [Timeline du Master](#master-timeline-full-trim-merge)).

La **chaîne d'effets** d'un preset est écrite dans le FX Loader de la tranche quand le preset initialise la tranche, et remplace la
chaîne du Loader (un preset sans FX la vide) ; c'est ensuite la chaîne du Loader qui s'exécute. Sans FX Loader relié à la tranche, ses
FX ne peuvent pas jouer, et la tranche le signale. Une chaîne comportant un effet absent de cette version de NexusTools, ou des réglages
qu'elle ne peut pas utiliser, n'est pas appliquée (le Loader reste tel quel) et la tranche en donne la raison ; le preset conserve
malgré tout cette chaîne quand il est enregistré de nouveau.

### Fichiers JSON {#json-files}

Dans le panneau ⚙, la section **Presets** propose **Load JSON** et **Save JSON** pour le Mixer complet, le master et chaque piste :

- **Save JSON** télécharge les réglages affichés par le node sous forme de fichier JSON lisible (c'est votre navigateur qui décide où il
  va).
- **Load JSON** lit un fichier que vous choisissez, le vérifie et l'applique aussitôt (une seule étape d'Undo). Un fichier non valide ne
  change rien et en donne la raison.

## Replier {#collapse}

Le petit bouton **▾** au bout droit de la rangée de boutons de chaque tranche (à droite de l'interrupteur d'une piste) replie la tranche
sur ses rangées de titre et de boutons ; **▸** la déplie telle qu'elle était (waveform, régions, tête de lecture, zones ouvertes). Replier
ne change que l'affichage : une piste repliée s'entend toujours dans le Master et sort toujours d'un Run, une lecture continue, et aucun
de ses réglages ne change. Tant qu'une tranche est repliée, sa rangée de boutons ne montre que son interrupteur et le bouton Replier.

**Collapse All**, à gauche de Reset All, replie le Master et chaque piste qui a un audio ; une fois tout replié, il devient **Expand All**
et déplie chaque tranche. Une piste sans audio ne montre de toute façon que ses rangées de titre et de boutons et n'a pas de bouton
Replier ; une piste dont l'audio est déconnecté revient dépliée. Les tranches repliées sont enregistrées avec le workflow, pour ce node
seulement ; Reset All ne les change pas.

## Reset All {#reset-all}

**Reset All**, à gauche de la ligne d'état, remet toutes les pistes et le Master à leurs réglages d'usine (régions, Loop, Level, Pan,
Speed, Pitch, interrupteur, Mute, Solo, FULL / TRIM / MERGE, EQ et Volume Envelope) en une seule modification (une seule étape d'Undo), après
confirmation.

- Une tranche dont le preset connecté est connu ici (un **Load & Save Preset - NexusTools**) reprend les réglages de ce preset, et ses FX
  retournent dans son FX Loader.
- Une tranche dont le preset connecté n'est connu que par une exécution reprend les réglages d'usine et reste en lecture seule jusqu'à
  ce que cette exécution la règle ; son FX Loader reste tel quel.
- Sans preset, la tranche reprend les réglages d'usine et son FX Loader garde ses effets, leur ordre et leur état ON / OFF ; les
  réglages de chaque effet reviennent aux valeurs d'usine (un effet que cette version de NexusTools ne connaît pas garde les siens).

Pause | Pass, les couleurs et la hauteur des waveforms, les connexions et les nodes de preset restent tels quels. Si le Mixer attend en
Pause, Continue transmet ensuite l'audio de l'exécution en pause avec les réglages remis à zéro. Après une exécution en Pass, Reset All
garde Pass et ne propose pas Continue de lui-même. Reset All attend tant qu'un Continue est en cours.

## Pause et Pass {#pause-and-pass}

**Pause | Pass** fonctionne comme sur Preview Audio (ses couleurs sont les couleurs Pause et Pass de NexusTools, **NexusTools > Appearance**) :

- **Pass** : l'audio passe directement.
- **Pause** : une exécution s'arrête après le Mixer ; les nodes suivants attendent et **Continue** apparaît. Modifiez les tranches et les
  presets, puis appuyez sur **Continue** : le Mixer transmet l'audio qu'il a reçu lors de cette exécution, avec ses réglages tels qu'ils
  sont à ce moment-là (régions, Levels, Pan, Speed, Pitch, EQ, les FX de ses FX Loaders, interrupteurs, Mute, Solo, le
  FULL / TRIM / MERGE des pistes et du Master). Rien de ce qui précède le Mixer n'est réexécuté. Continue disparaît ensuite jusqu'à ce
  que vous fassiez une modification qui change le son : modifiez et appuyez de nouveau, aussi souvent que vous voulez, chaque fois à
  partir de l'audio de cette exécution. Loop, la tête de lecture, une sélection ou l'affichage ne le font jamais revenir. Une pause créée
  par une version plus ancienne de NexusTools demande une nouvelle exécution. La Pause vous prévient une fois, selon son réglage
  **Notifications**.

Après une exécution en **Pass**, le Mixer garde lui aussi l'audio de cette exécution quand il le peut (jusqu'à 1 Go, s'il reste de la
place dans le dossier temporaire de ComfyUI). La première modification qui change le son fait alors passer le Mixer en **Pause** et
affiche **Continue** : le prochain Run ordinaire s'arrêtera ici, donc choisissez Pass pour enchaîner de nouveau directement. Quand
l'audio d'une exécution n'a pas pu être gardé, la première modification en donne la raison et le Mixer reste en Pass.

Une piste dont vous modifiez le Load Audio ou le node de chargement de fichier après l'exécution (ses régions, son mode, son fichier)
s'affiche telle qu'elle est maintenant, et Continue réexécute ce node de chargement pour elle ; les autres pistes viennent toujours de
l'audio de l'exécution.

Une piste que vous branchez, rebranchez ou videz après l'exécution suit la même règle : un Load Audio, un Load Video ou un node de
chargement de fichier est réexécuté pour elle, un Voice Changer ou un Speaker Diarization qui a livré son audio (Continue ou Update
output ; un Voice Changer aussi par une exécution en Pass, non modifié depuis) donne cet audio sans être réexécuté, et une piste vidée est retirée. Toute autre nouvelle source n'est connue qu'après une
exécution : Continue n'est alors pas proposé, et le message nomme la piste, son node source et ce qu'il faut faire.

Continue n'est pas proposé, et en donne la raison, quand l'origine de l'audio de l'exécution a changé : la source d'une piste calculée par
un autre node, un preset en amont, le réglage Mixer Sample Rate, ou un réglage en amont du Mixer, vérifié au moment où vous appuyez (une
seed que ComfyUI change après chaque exécution ne compte pas). Relancez alors le workflow. Chaque Continue réexécute ce qui suit le
Mixer : un node Save placé là enregistre chaque fois un nouveau fichier, sans jamais écraser un précédent. L'audio gardé reste dans le
dossier temporaire de ComfyUI jusqu'à ce qu'une exécution plus récente du même Mixer le remplace ou que ComfyUI redémarre ; après un
rechargement de la page, relancez le workflow pour continuer.

Choisir Pass pendant que le node attend ne change que ce que fera la prochaine exécution. Pause | Pass ne change que quand vous le
choisissez, ou, après une exécution en Pass dont l'audio a été gardé, à la première modification qui change le son (voir plus haut). Un
Mixer qui attend Continue le garde dans son propre onglet de workflow : changer d'onglet ou ouvrir un autre workflow ne l'affiche jamais
sur un autre Mixer, et il est de nouveau là quand vous revenez. La Pause ne fonctionne que dans le workflow principal : un Mixer en Pause
à l'intérieur d'un subgraph est refusé quand le workflow est mis en file d'attente.

Si NexusTools ne peut pas vérifier ce que Continue réutilise, un résultat conservé ou un fichier source (la vérification a expiré ou échoué), rien n'est mis en file d'attente et le message le dit : réessayez. Seul un fichier vraiment absent ou modifié est signalé comme absent ou modifié.

## Réglages {#settings}

Le panneau ⚙ : **Workflow** (Behavior, Pause ou Pass), **Waveforms** (la hauteur de waveform de toutes les tranches, 100 px pour un
nouveau Mixer, et une couleur pour chaque tranche), **Presets** (les fichiers JSON ci-dessus) et **Notifications** (Global, ou les
réglages propres à ce node). **Save as default** fait du Behavior, de la hauteur de waveform et des couleurs ceux de tout nouveau Mixer.
L'EQ, les FX et le Level se règlent sur les tranches, pas dans ce panneau.

![Le panneau Settings du Mixer : Workflow, Waveforms, Presets et Notifications](asset/help/nodes/nexustools_mixer_02_settings.webp)

## Anciens workflows {#older-workflows}

`gate`, `state` et `sample_rate` sont réglés uniquement par le node (la rangée Pause | Pass, les tranches, le réglage Mixer Sample Rate)
et n'ont pas de socket d'entrée. Le lien d'un ancien workflow sur l'un d'eux est conservé et remplace toujours ce que le node affiche et
règle (un `sample_rate` relié prend le pas sur le réglage Mixer Sample Rate), et un avertissement le signale au chargement du workflow.
Un tel lien ne peut pas être remplacé par un autre ; supprimez-le pour rendre au node ses propres valeurs.
