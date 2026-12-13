# Reverse Reverb {#reverse-reverb}

Reverse Reverb fait monter une réverbération avant chaque son et l'arrête là où le son commence, comme une réverbération passée à l'envers : la voix classique des fantômes, des rêves et des flashbacks. Les mots eux-mêmes ne sont pas inversés : seule la réverbération est jouée à l'envers.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le champ de recherche) et cliquez sur **Reverse Reverb** : il s'ajoute à la fin de la **CHAIN**. Les presets d'usine **Reverse Reverb**, **Ghost** et **Hallucination** de l'onglet **Presets** le contiennent déjà (voir [Usages cinématographiques](#cinematic-uses) et le [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec ses commandes en dessous. Chaque modification s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à droite de la rangée d'onglets de la zone FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Un fantôme, un esprit, une voix de l'au-delà : chaque mot semble aspiré depuis le néant.
- Rêves, flashbacks, hallucinations, une voix entendue dans la tête : une impression étrange, comme si le temps remontait.
- Une montée dramatique vers un mot ou un bruitage (un whoosh qui mène à un impact).
- Pour une pièce ou un hall ordinaires, utilisez plutôt le [Space](#doc/guides/space). Pour des répétitions après le son, l'[Echo](#doc/guides/echo). Reverse Reverb n'ajoute rien après le son : placez un Space après lui pour obtenir une queue (c'est ce que fait le preset **Ghost**).

## Réglages {#settings}

Dans la zone FX du Mixer et du Voice Changer, **Simple** affiche les réglages essentiels (**Swell**, **Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**) et **Advanced** les affiche tous. Un réglage masqué garde sa valeur et reste appliqué (voir [Commandes des FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile** : **Default**, puis les profils qui portent le nom des presets du catalogue qui l'utilisent, **Reverse Reverb**, **Ghost** et **Hallucination** (tableau ci-dessous), puis vos propres presets enregistrés. Dès que vous touchez une commande, « \<name\> · Modified » s'affiche (ou **Custom**). **Save Profile** enregistre les valeurs actuelles dans la liste **Profile** ou dans un fichier ; **Load Profile** charge un tel fichier ([FX presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Swell** (de 0,1 à 3 s, par pas de 0,05 s ; 1 s par défaut) : la durée de la montée de la réverbération avant chaque son. **Plus long** : une montée lente et inquiétante, des mots qui se fondent davantage les uns dans les autres. **Plus court** : un « whoosh » rapide juste avant chaque mot, une parole plus facile à suivre. De 0,5 à 1 s pour la parole. En direct, la lecture est retardée de la durée du Swell (voir [Limites](#limitations)).
- **Wet** (de -60 à +12 dB, par pas de 0,5 dB ; -6 dB par défaut) : le niveau de la montée. **Dry** (de -60 à +12 dB ; 0 dB par défaut) : le niveau du son d'origine ; baissez-le pour rendre la voix plus fantomatique (**Ghost** : -4 dB). **Low Cut** (Off, ou de 1 à 1000 Hz ; 80 Hz par défaut) : retire les graves sous cette fréquence, sur la montée seulement (un filtre doux de 12 dB/octave).
- La pièce, comme dans [Space](#doc/guides/space) : **Length**, **Width** (de 0,3 à 500 m ; 30 m et 20 m par défaut), **Height** (de 0,3 à 300 m ; 12 m par défaut), **Walls (L)**, **Walls (W)**, **Floor**, **Ceiling** (de 0 à 99 % ; 85 % chacun par défaut), **Decay** (de 0,05 à 12 s ; 2 s par défaut), **HF Decay** (de 10 à 150 % ; 60 % par défaut), **LF Decay** (de 50 à 200 % ; 110 % par défaut), **Pre-delay** (de 0 à 200 ms ; 0 ms par défaut), **Early Time** (de 10 à 2000 ms ; 80 ms par défaut), **Early** (de -24 à +12 dB ; 0 dB par défaut), **Late** (de -40 à +12 dB ; 0 dB par défaut), **Stereo** (de 0 à 100 % ; 70 % par défaut) et **Seed** (de 0 à 9999 ; 1 par défaut). Chacun a le sens décrit sur la page Space ; ici, ils façonnent la montée, jouée à l'envers (voir ci-dessous).

| Profile | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1 s | -6 dB | 0 dB |
| Reverse Reverb | 1 s | -4 dB | 0 dB |
| Ghost | 0,9 s | -3 dB | -4 dB |
| Hallucination | 0,6 s | -10 dB | 0 dB |

Les quatre utilisent la même pièce : 30 × 20 × 12 m, surfaces 85 %, Decay 2 s, HF Decay 60 %, LF Decay 110 %, Low Cut 80 Hz.

## Comment les réglages interagissent {#how-the-settings-work-together}

- L'effet construit la réverbération de la pièce (avec le même modèle que [Space](#doc/guides/space)), en garde les **Swell** premières secondes et les joue à l'envers devant chaque son : le début fort de la réverbération tombe juste avant le son, sa fin faible au début de la montée. La montée est donc lente au départ, puis de plus en plus rapide jusqu'au son.
- **Decay** donne sa forme à la montée. Avec un **Decay** long par rapport au **Swell**, la montée part déjà forte et progresse régulièrement. Avec un **Decay** court, on n'entend presque rien jusqu'à l'instant qui précède le son.
- La montée ne peut pas être plus longue que la réverbération elle-même : environ Pre-delay + 1,3 × Decay (× LF Decay au-dessus de 100 %) + 0,05 s, soit environ 2,9 s avec la pièce par défaut (Decay 2 s). Un **Swell** plus long utilise alors simplement toute la réverbération : il n'apporte rien de plus, en direct comme lors d'une exécution.
- **Pre-delay**, joué à l'envers, devient un court silence entre la fin de la montée et le son : un petit blanc qui laisse chaque mot démarrer net.
- Les premières réflexions forment le début de la réverbération ; à l'envers, elles arrivent donc tout à la fin de la montée, juste avant le son : un **Early** plus haut donne une salve plus sèche, qui crépite, juste avant chaque mot.
- Chaque son reçoit sa propre montée, et ces montées s'additionnent : dans une parole rapide, celles des mots suivants s'élèvent déjà pendant le mot en cours. Un **Swell** plus court ou un **Wet** plus bas garde les mots séparés.

## Usages cinématographiques {#cinematic-uses}

- **Reverse Reverb** (**Creative**) : l'effet seul (Wet -4 dB), puis un [Gain](#doc/guides/gain).
- **Ghost** (**Creative**) : Reverse Reverb (Swell 0,9 s, Wet -3 dB, Dry -4 dB), puis un chorus lent ([Modulation](#doc/guides/modulation)), un [Tone](#doc/guides/tone) et le [Space](#doc/guides/space) d'une église, qui ajoute la queue après chaque mot.
- **Hallucination** (**Creative**) : un vibrato, un léger [Pitch Shift](#doc/guides/pitch_shift) (+30 cents), un [Echo](#doc/guides/echo) ping-pong, puis une Reverse Reverb courte (Swell 0,6 s, Wet -10 dB).
- Une montée vers un mot ou un impact : placez la réplique seule sur une piste ou une région du Mixer avec Reverse Reverb, un Swell de 1,5 à 3 s et un **Decay** long (de 3 à 6 s), pour une montée longue et régulière.

## Limites {#limitations}

- En direct, l'effet doit entendre un son avant de pouvoir monter vers lui : ce que vous entendez est retardé de la durée de la montée (le **Swell**, ou toute la réverbération si elle est plus courte ; jusqu'à 3 s). La tête de lecture montre ce que vous entendez, et le Mixer garde ses pistes synchronisées. Une exécution n'a pas ce retard.
- Un son placé tout au début de l'audio n'a pas de montée avant lui : la timeline est conservée et rien n'est ajouté avant 0. Il n'y a pas d'**Extend** : rien n'est ajouté après l'audio non plus.
- Une piste mono reçoit une montée mono : **Stereo** demande une piste stéréo.
- La réverbération de la pièce est recalculée à chaque modification de la pièce ou du **Swell** (en direct, 150 ms après que vous avez cessé de bouger un curseur). **Wet**, **Dry** et **Low Cut** changent immédiatement.
