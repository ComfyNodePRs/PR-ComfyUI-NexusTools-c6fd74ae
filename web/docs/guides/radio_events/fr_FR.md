# Radio Events {#radio-events}

Radio Events ajoute, autour de chaque réplique, les sons d'une radio émetteur-récepteur (talkie-walkie, CB) : le clic du bouton d'émission, le bref souffle du récepteur qui s'ouvre, des bips, vos propres fichiers son, et un léger souffle sous la voix. La voix elle-même n'est pas modifiée : pour le son de radio, étroit et distordu, placez un [Device](#doc/guides/device) avant lui.

Les termes que vous croiserez sur cette page :

- **Émission** : un passage de parole envoyé par radio, du moment où l'on appuie sur le bouton d'émission jusqu'au moment où on le relâche.
- **Push-to-talk (PTT)** : le bouton d'émission de la radio, sur lequel on appuie pour parler. L'appui comme le relâchement font un petit clic.
- **Squelch** : le circuit qui rend un récepteur muet quand personne ne parle. Quand un signal arrive ou disparaît, il s'ouvre ou se ferme avec un bref souffle.
- **Roger Beep** : le bip de fin d'émission que certaines radios envoient quand on relâche le bouton, pour dire « à vous ». Chaque poste CB a le sien.
- **Courtesy tone** : le bip de courtoisie qu'envoie un relais (une station qui réémet ce qu'elle capte) quand un correspondant a fini de parler, pour signaler que le canal est libre.
- **Carrier** : la porteuse, c'est-à-dire le signal radio lui-même. Ici, le léger souffle d'un canal ouvert pendant que quelqu'un émet.

Dans le node **FX Loader - NexusTools**, ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le champ de recherche) et cliquez sur **Radio Events** : il s'ajoute à la fin de la **CHAIN**. Vous pouvez aussi ajouter un preset d'usine qui l'utilise (onglet **Presets**, voir le [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié : une piste ou le Master du [Mixer](#doc/nodes/NexusTools_Mixer), ou une tranche du [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Vous entendez tout en direct pendant que vous les manipulez. Le **?** de sa ligne dans l'onglet **FX**, comme celui tout à droite de la rangée d'onglets FX de la tranche, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Un dialogue au talkie-walkie, à la CB, sur une radio de police ou militaire, ou à l'interphone : les clics et les bips disent à l'auditeur « c'est une radio ». Placez-le après un [Device](#doc/guides/device) qui donne à la voix son timbre de radio, comme le font les presets Device.
- Un dialogue découpé en régions du Mixer ou en répliques séparées : chaque réplique devient une émission, avec ses propres sons de début et de fin (**Trigger** = **Sample Boundaries**).
- Un long enregistrement avec des pauses naturelles (de l'ambiance entre les phrases) : **Trigger** = **Speech Detection** repère les phrases d'après leur niveau.
- Un bip de fin d'émission ou un bip de courtoisie comme signal « message terminé » dans une scène de science-fiction ou de jeu vidéo.
- Le timbre de radio lui-même (bande étroite, distorsion) relève de [Device](#doc/guides/device). Un souffle ou une ronflette continus, de [Noise](#doc/guides/noise). Les coupures, les glitchs ou la recherche de station, de [Signal](#doc/guides/signal).

## Réglages {#settings}

Dans la zone FX du Mixer et du Voice Changer, **Simple** affiche les réglages essentiels (**Trigger**, **Threshold**, **PTT Press**, **Squelch In**, **Roger Beep**, **PTT Release**, **Squelch Tail**, **Level**, **Carrier**, **Extend**) et **Advanced** les affiche tous. Un réglage masqué garde sa valeur et reste appliqué (voir [Commandes des FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile** : **Default**, puis les réglages que lui donnent les presets d'usine, sous le nom de chaque preset : **Walkie-Talkie**, **CB Radio**, **Police Radio**, **Military Radio**, **Intercom**, **Helmet Comms**, **Squelch Burst**, **Squelch Tail**, **Roger Beep**, **Repeater Courtesy Tone**, **Custom Start and End**, **All Events Combined**, **Walkie Bad Reception** ; puis vos propres presets enregistrés. Dès que vous touchez une commande, le profil s'affiche comme modifié (par exemple **CB Radio · Modified**, ou **Custom**). **Save Profile** / **Load Profile** : voir [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).

### Repérer les émissions {#finding-the-transmissions}

- **Trigger** (**Sample Boundaries** par défaut) : la façon dont l'effet décide où une émission commence et où elle finit.
  - **Sample Boundaries** : chaque passage d'audio compris entre deux silences numériques est une émission. Un silence numérique, ce sont des échantillons à zéro ou presque : ce que les régions du Mixer laissent entre elles, ou un vrai silence entre les répliques. Une pause qui contient encore de l'ambiance ne termine pas une émission.
  - **Speech Detection** : chaque phrase plus forte que **Threshold** (niveau mesuré sur 10 ms) est une émission. Elle se termine **Hold** après le dernier passage fort. Une bouffée de son de 50 ms ou moins est ignorée.
- **Silence** (avec Sample Boundaries ; de -120 à -40 dB ; -90 dB par défaut) : le niveau en dessous duquel l'audio compte comme un silence numérique. **Plus haut** : les passages faibles (une fin de son, un bruit très bas) comptent aussi comme du silence ; les émissions se terminent plus tôt et se découpent plus souvent. **Plus bas** : seul un vrai silence numérique termine une émission.
- **Min Gap** (avec Sample Boundaries ; de 50 à 300 ms ; 300 ms par défaut) : le silence le plus court qui sépare deux émissions. **Plus haut** : les courts blancs sont enjambés, il y a moins d'émissions. **Plus bas** : chaque court silence lance une nouvelle émission, avec ses propres clics et bips.
- **Threshold** (avec Speech Detection ; de -80 à 0 dB ; -42 dB par défaut) : le niveau qu'un son doit atteindre pour compter comme de la parole. **Plus haut** : seules les phrases fortes comptent, des mots prononcés doucement peuvent passer à la trappe. **Plus bas** : les respirations et le bruit de fond peuvent compter aussi.
- **Hold** (avec Speech Detection ; de 50 à 2000 ms ; 450 ms par défaut) : la durée qu'une pause doit atteindre pour terminer l'émission. **Plus haut** : une émission couvre plusieurs phrases, et les sons de fin arrivent plus longtemps après le dernier mot. **Plus bas** : chaque courte pause termine l'émission.

### Sons de début {#start-sounds}

- **PTT Press** (Push-To-Talk Press ; Off / On ; On par défaut) : le clic de pression du bouton d'émission, 0,12 s avant l'émission.
- **Squelch In** (Off / On ; Off par défaut) : un bref souffle de 80 ms, celui du récepteur qui s'ouvre, juste avant l'émission.
- **Intro Beep** (Off / On ; Off par défaut) : un bip de 250 ms qui se termine juste avant l'émission. Sa fréquence vaut 2,5 fois **Beep Freq**.
- **Start File** (None par défaut) : votre propre son de début, un fichier audio du dossier input de ComfyUI (la même liste que Load Audio, mixé en mono). Il se termine à l'instant où l'émission commence. **None** : aucun fichier.

### Sons de fin {#end-sounds}

Activer un son de fin, ou choisir un autre bip dans **Roger Beep**, active aussi **Extend**, pour que les sons de fin de la dernière réplique s'entendent en entier.

- **Roger Beep** (**Generic Two-Tone** par défaut) : le bip de fin d'émission.
  - **Off** : pas de bip.
  - **Generic Two-Tone** : deux tonalités de 70 ms, la première à **Beep Freq**, la seconde 1,6 fois plus haut.
  - Le bip de l'un des 20 vrais postes CB, reconstitué à partir de l'analyse de son enregistrement (sa hauteur, ses glissements, son timbre et sa durée) : **Globephone GS-480DX**, **HAM International Concorde II**, **HAM International Multimode II**, **Lafayette AFS-805 MKII**, **Lafayette AFS-805B**, **Major M688**, **Midland 7001**, **Midland ALAN 8001**, **Midland ALAN 87**, **Petrusse Pacific 2002 RE**, **President Grant DX**, **President Jackson MK1**, **President Lincoln**, **Sommerkamp TS-2000DX**, **Sommerkamp TS-790 DX**, **Super Galaxy**, **Super Star 360FM**, **Super Star 3900 MK1**, **Swiss Wipe 2000**, **Westland 707**.
- **PTT Release** (Off / On ; On par défaut) : le clic du bouton d'émission qu'on relâche, juste après le bip de fin d'émission.
- **Squelch Tail** (Off / On ; Off par défaut) : le souffle de 230 ms du récepteur qui se referme quand le signal disparaît, après le clic de relâchement.
- **Courtesy** (Off / On ; Off par défaut) : le bip de courtoisie d'un relais, deux tonalités de 100 ms (800 Hz puis 600 Hz), 0,35 s après les autres sons de fin.
- **End File** (None par défaut) : votre propre son de fin, un fichier audio du dossier input de ComfyUI, joué après tous les autres sons de fin.

### Niveau, bips et souffle {#level-beeps-and-hiss}

- **Level** (de -60 à 0 dB ; -16 dB par défaut) : le niveau de tous les sons de début et de fin. **Plus haut** : des clics et des bips plus forts. **Plus bas** : des sons discrets sous la voix.
- **Beep Freq** (Beep Frequency, la fréquence du bip ; actif quand **Intro Beep** est activé ou que **Roger Beep** est sur **Generic Two-Tone** ; de 300 à 3000 Hz ; 1000 Hz par défaut) : la hauteur de l'Intro Beep et du bip de fin d'émission générique. **Plus haut** : un bip plus aigu, plus fin. **Plus bas** : un bip plus sourd.
- **Roger Level** (actif quand **Roger Beep** n'est pas sur Off ; de -24 à +6 dB ; 0 dB par défaut) : le niveau du bip de fin d'émission par rapport aux autres sons ; 0 dB = le même niveau que **Level**.
- **Roger Pitch** (actif quand **Roger Beep** n'est pas sur Off ; de -12 à +12 st ; 0 st par défaut) : monte ou descend le bip de fin d'émission, en demi-tons (st ; 12 demi-tons = une octave). 0 = tel qu'enregistré (un poste CB) ou à **Beep Freq** (le bip générique).
- **Roger Length** (actif quand **Roger Beep** n'est pas sur Off ; de 25 à 400 % ; 100 % par défaut) : allonge ou raccourcit le bip de fin d'émission sans changer sa hauteur. 100 % = tel qu'enregistré (un poste CB) ou 70 ms par tonalité (le bip générique). **Plus haut** : un bip plus lent, plus long. **Plus bas** : un petit gazouillis rapide.
- **Carrier** (de -90 à -20 dB ; Off par défaut) : un léger souffle (sans aigus au-dessus de 5 kHz) qui ne joue que pendant chaque émission, comme un canal ouvert. **Off** à -90 dB. Vers -48 à -36 dB, il s'entend nettement sous la voix (les presets utilisent -46, -48 et -36 dB).
- **Seed** (de 0 à 9999 ; 1 par défaut) : une autre variante aléatoire des clics, des souffles de squelch et du souffle de la porteuse.
- **Extend** (Extend Duration ; Off / On ; On par défaut) : garde les sons de fin qui tombent après la fin de l'audio. Sur une piste du Mixer ou le Master, la timeline s'allonge jusqu'à ce qu'ils se terminent ; en direct, la lecture continue jusqu'à leur fin. **Off** : la timeline est conservée, et un son de fin qui dépasse la fin disparaît en fondu.

## Comment les réglages interagissent {#how-the-settings-work-together}

- L'effet repère d'abord les émissions (**Trigger** et ses deux réglages). Chacune reçoit ensuite ses sons de début avant elle et ses sons de fin après elle. Sons de début et sons de fin se combinent librement.
- Les émissions sont repérées dans l'audio tel qu'il entre dans la chaîne FX. Un [Noise](#doc/guides/noise) ou un [Signal](#doc/guides/signal) placé avant Radio Events ne masque donc jamais un blanc et n'en crée jamais de faux : le bruit joue en continu, mais les clics et les bips suivent les répliques de l'audio d'origine.
- Avec **Sample Boundaries**, les sons de début se placent dans cet ordre : **Start File** (se termine au début de l'émission), **Intro Beep** (se termine 20 ms avant), **PTT Press** (0,12 s avant), **Squelch In** (0,09 s avant). Aucun ne commence plus de 0,35 s avant l'émission (un Start File plus long empiète sur la voix), ni avant la fin de l'émission précédente.
- Avec **Speech Detection**, tous les sons de début partent du début détecté de la phrase : ils recouvrent donc son tout premier instant. Les sons de fin commencent **Hold** après le dernier passage fort.
- Les sons de fin s'enchaînent : **Roger Beep**, **PTT Release** (10 ms plus tard), **Squelch Tail**, **Courtesy** (0,35 s plus tard), **End File**.
- **Level** règle tous les sons de début et de fin ; **Roger Level** monte ou baisse le bip de fin d'émission par-dessus. **Carrier** a son propre niveau.
- Les sons de fin activent **Extend** pour vous, mais vous pouvez le désactiver ensuite.

## Usages cinématographiques {#cinematic-uses}

- Talkie-walkie : le preset **Walkie-Talkie** (famille Device) : PTT Press, Generic Two-Tone avec Beep Freq à 1400 Hz, PTT Release, Squelch Tail et une porteuse à -46 dB.
- Routier à la CB : le preset **CB Radio** utilise le bip du **President Lincoln**. Essayez un autre poste, puis **Roger Pitch** et **Roger Length** pour vous l'approprier.
- Central de police : **Police Radio** (PTT Press, PTT Release, Squelch Tail, sans bip, et un léger souffle pendant l'émission : **Carrier** -44 dB) ; **Police Radio in Office** y ajoute une pièce.
- Militaire : **Military Radio** (PTT Press, Squelch In, PTT Release). Un pilote ou un astronaute : **Helmet Comms** (Intro Beep et Generic Two-Tone avec Beep Freq à 1010 Hz, sans clics).
- Relais ou radioamateur : **Repeater Courtesy Tone** (Squelch Tail, puis le bip de courtoisie).
- Mauvaise réception : **Walkie Bad Reception** (évanouissements et coupures de Signal avant Radio Events, porteuse à -36 dB).
- Sons de marque : **Custom Start and End**, puis choisissez un **Start File** et un **End File** dans votre dossier input.

## Limites {#limitations}

- En direct, l'effet écoute 0,35 s à l'avance pour que les sons de début puissent jouer avant la voix, comme lors d'une exécution : ce que vous entendez démarre 0,35 s après Play (0,7 s avec deux Radio Events dans une même chaîne). La tête de lecture montre ce que vous entendez et, avec **Loop**, le passage suivant ne démarre qu'une fois les sons de fin joués.
- Les sons de fin de la dernière réplique ont besoin d'**Extend** quand l'audio se termine juste après. Dans le Voice Changer, la voix envoyée à la conversion garde sa durée (un son de fin qui dépasse sa fin y disparaît en fondu) ; la sortie et la lecture propres à la section gardent toute la queue.
- **Sample Boundaries** a besoin d'un vrai silence numérique (au niveau de **Silence** ou en dessous, et plus long que **Min Gap**). Un enregistrement avec de l'ambiance entre les répliques forme une seule émission : utilisez **Speech Detection**, ou découpez-le en régions.
- Les bips de fin d'émission des postes CB sont reconstitués à partir d'une analyse de la hauteur et du niveau d'un enregistrement : proches de l'original, mais ce n'est pas l'enregistrement lui-même (aucun enregistrement n'est fourni avec NexusTools).
- Un **Start File** ou un **End File** doit se trouver dans le dossier input de ComfyUI. S'il manque, l'exécution s'arrête sur une erreur. En direct, le navigateur le charge, et il s'entend une fois chargé.
