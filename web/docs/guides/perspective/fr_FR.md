# Perspective {#perspective}

Perspective place le son dans la scène : près du micro ou au loin, derrière une porte, un mur ou une vitre, à travers un masque ou un casque, entendu d'une seule oreille, qui s'approche, s'éloigne ou passe. Une source en mouvement peut avoir son effet Doppler : la hauteur monte pendant qu'elle se rapproche et descend pendant qu'elle s'éloigne, comme une sirène qui passe. Perspective modifie le niveau, les aigus, les graves et le décalage dans le temps comme le font la distance et les obstacles ; il n'ajoute aucune pièce (pas de réverbération).

Dans le node **FX Loader - NexusTools**, ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le champ de recherche) et cliquez sur **Perspective** : il s'ajoute à la fin de la **CHAIN**. Vous pouvez aussi ajouter un preset d'usine qui l'utilise (onglet **Presets**, voir le [catalogue](#doc/guides/fx_catalogue)). Ses réglages se trouvent dans la zone **FX** de la tranche à laquelle le FX Loader est relié : une piste ou le Master du [Mixer](#doc/nodes/NexusTools_Mixer), ou une tranche du [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Vous entendez tout en direct pendant que vous les manipulez. Le **?** de sa ligne dans l'onglet **FX**, comme celui tout à droite de la rangée d'onglets FX de la tranche, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Un personnage hors champ, de l'autre côté de la rue ou au fond du décor : **Distance**, avec **Level** et **Air**, le rend plus faible et plus terne, « plus loin ».
- Une voix dans la pièce voisine, derrière une porte ou une fenêtre, à l'extérieur d'une voiture : les réglages d'occlusion (l'occlusion, c'est un obstacle entre la source et l'auditeur ; **Occl. LP**, **Occl. Loss**, la résonance).
- Une voix à travers un masque à gaz, un casque de cosmonaute ou sous une couverture : une occlusion légère avec une résonance.
- Une voix proche, intime (voix off, ASMR, podcast) : **Proximity** ajoute les graves d'un micro utilisé de près.
- Une voiture, un drone ou un personnage qui s'approche, s'éloigne ou passe : **Motion** avec **Doppler**.
- Une pensée ou une radio entendue d'une seule oreille, sur une piste stéréo : **Ear**.
- Pour la pièce autour du son (réflexions, queue de réverbération), utilisez plutôt [Space](#doc/guides/space) ; placez-le après Perspective pour une voix lointaine dans une salle. Pour un son de téléphone ou de radio, [Device](#doc/guides/device). Pour corriger le timbre en général, [Tone](#doc/guides/tone). Pour placer une piste mono à gauche ou à droite, le réglage **Pan** de la piste dans le [Mixer](#doc/nodes/NexusTools_Mixer).

## Réglages {#settings}

Dans la zone FX du Mixer et du Voice Changer, **Simple** affiche les réglages essentiels (**Motion**, **Distance**, **From**, **To**, **Start**, **Duration**, **Air**, **Occl. LP**, **Occl. Loss**) et **Advanced** les affiche tous. Un réglage masqué garde sa valeur et reste appliqué (voir [Commandes des FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile** : **Default**, puis les réglages que lui donnent les presets d'usine, sous le nom de chaque preset : **Close**, **Near**, **Distant**, **Very Distant**, **Behind Door**, **Behind Wall**, **Behind Glass**, **Next Room**, **Outside Vehicle**, **Inside Vehicle**, **Muffled**, **Through Mask**, **Through Helmet**, **Left Ear**, **Right Ear**, **Approaching**, **Moving Away**, **Doppler**, **Tinnitus**, **Voice Over**, **Radio Announcer**, **Podcast** ; puis vos propres presets enregistrés. Dès que vous touchez une commande, le profil s'affiche comme modifié (par exemple **Behind Door · Modified**, ou **Custom**). **Save Profile** / **Load Profile** : voir [FX presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Motion** (**Static** par défaut) : **Static** : la source reste à **Distance**. **Approaching** : elle va de **From** à **To**. **Moving Away** : de **To** à **From**. **Pass-By** : elle passe devant l'auditeur ; elle est à **From** au début et à la fin du mouvement, et à **To** (au plus près) à mi-parcours.
- **Distance** (affiché avec Static ; de 0,05 à 500 m ; 5 m par défaut) : l'éloignement de la source. **Plus haut** : plus faible (avec **Level**) et plus terne (avec **Air**). **Plus bas** : plus fort et plus brillant ; plus près que **Ref.**, le son devient plus fort que l'original.
- **From** (affiché avec un mouvement ; de 0,5 à 500 m ; 20 m par défaut) : avec Approaching / Moving Away, la distance éloignée ; avec Pass-By, la distance aux deux extrémités.
- **To** (affiché avec un mouvement ; de 0,5 à 500 m ; 1,5 m par défaut) : avec Approaching / Moving Away, la distance proche ; avec Pass-By, la distance au plus près.
- **Start** (affiché avec un mouvement ; de 0 à 600 s ; 0,5 s par défaut) : le début du mouvement, en secondes sur la timeline. Avec Approaching / Moving Away, la source attend avant cet instant à sa première distance. Avec Pass-By, la source se déplace en permanence à vitesse constante et se trouve à **From** à l'instant **Start**.
- **Duration** (affiché avec un mouvement ; de 0,1 à 600 s ; 4 s par défaut) : la durée du mouvement. Approaching et Moving Away démarrent et s'arrêtent en douceur, puis la source reste à sa dernière distance ; avec Pass-By, elle continue ensuite de s'éloigner. **Plus bas** : un mouvement plus rapide, un effet Doppler plus marqué.
- **Doppler** (affiché avec un mouvement ; de 0 à 100 % ; 100 % par défaut) : l'intensité du changement de hauteur d'une source en mouvement. **100 %** : l'effet réel, avec un son qui se propage à 343 m/s. **Plus bas** : un changement de hauteur plus faible. **0 %** : aucun.
- **Ref.** (Reference distance, la distance de référence ; de 0,1 à 10 m ; 1 m par défaut) : la distance à laquelle le son garde son propre niveau, et au-delà de laquelle **Air** commence à le ternir.
- **Level** (Level Follow ; de 0 à 100 % ; 100 % par défaut) : à quel point le niveau suit la distance. **100 %** : la loi naturelle, -6 dB chaque fois que la distance double au-delà de **Ref.** (5 m avec une Ref. de 1 m : environ -14 dB). **Plus bas** : une baisse plus douce. **0 %** : le niveau est conservé, seuls le timbre et le décalage dans le temps changent.
- **Air** (Off / On ; On par défaut) : les aigus que l'air absorbe sur la distance. Les fréquences au-dessus de 5 kHz environ sont baissées de 0,08 dB par mètre au-delà de **Ref.**, de 24 dB au plus. Subtil de près, nettement plus terne au-delà de 50 à 100 m.
- **Proximity** (de -12 à +12 dB ; 0 dB par défaut) : le surplus de graves qu'un micro capte tout près de la bouche (l'effet de proximité) : accentue ou atténue les fréquences sous 120 Hz environ. **Plus haut** : plus chaud, plus plein, « collé au micro ». **Plus bas** : plus fin, comme avec un micro lointain ou petit. Il ne suit pas **Distance** : réglez-le vous-même.
- **Occl. LP** (Occlusion Low-Pass, le filtre passe-bas de l'obstacle ; de 0 à 20000 Hz ; Off par défaut) : la fréquence la plus haute qui traverse encore l'obstacle (porte, mur, masque) ; tout ce qui est au-dessus est coupé. **Off** à 0. **Plus bas** : plus étouffé (un mur vers 400 Hz, une porte vers 900 Hz, une vitre vers 3500 Hz). **Plus haut** : un obstacle plus léger.
- **Occl. Slope** (Occlusion Slope, la pente de coupure ; actif quand **Occl. LP** est actif ; **12 dB/oct** ou **24 dB/oct** ; 12 dB/oct par défaut) : la raideur avec laquelle les aigus sont coupés au-dessus d'**Occl. LP**. **24 dB/oct** : un obstacle épais et massif. **12 dB/oct** : plus doux, plus naturel pour une vitre ou un tissu.
- **Occl. Loss** (Occlusion Loss, la perte à travers l'obstacle ; de 0 à 60 dB ; 0 dB par défaut) : le niveau perdu en traversant l'obstacle, quelle que soit la valeur d'**Occl. LP**.
- **Res. Freq** (Resonance Frequency, la fréquence de résonance ; de 0 à 8000 Hz ; Off par défaut) : la hauteur de la résonance propre à l'obstacle, la note sur laquelle il sonne (le boum d'une porte, le tintement d'un casque). **Off** à 0.
- **Res. Gain** (Resonance Gain, le gain de la résonance ; actif quand **Res. Freq** est actif ; de -12 à +18 dB ; 0 dB par défaut) : l'accentuation ou l'atténuation de la résonance. À 0 dB, la résonance n'a aucun effet.
- **Res. Q** (Resonance Q ; actif quand **Res. Freq** est actif ; de 0,3 à 10 ; 1,5 par défaut) : l'étroitesse de la résonance. **Plus haut** : une note étroite, qui sonne. **Plus bas** : une coloration large.
- **Ear** (**Both**, **Left** ou **Right** ; **Both** par défaut) : le son entendu d'une seule oreille, sur une piste stéréo : l'autre oreille le reçoit plus terne, 7 dB plus faible et 0,65 ms plus tard (l'ombre de la tête). Une piste mono reste mono : placez-la avec son **Pan**.

## Comment les réglages interagissent {#how-the-settings-work-together}

- À l'intérieur de l'effet, l'ordre est le suivant : l'obstacle (**Occl. LP**, la résonance, **Occl. Loss**), puis **Proximity**, puis la distance (**Air**, le retard Doppler, **Level**), puis **Ear**.
- **Distance** (ou, avec un mouvement, la distance qui varie) pilote **Level** et **Air**, tous deux mesurés à partir de **Ref.**. Avec **Level** à 0 % et **Air** sur Off, **Distance** n'a aucun effet sur une source immobile.
- Dans les presets d'obstacle (**Behind Door** … **Through Helmet**), **Distance** est égale à **Ref.** (1 m) : le changement de niveau vient seulement d'**Occl. Loss**. Les presets de distance changent volontairement le niveau (une voix lointaine est plus faible) ; les presets de voix proche (**Close**, **Voice Over**, **Radio Announcer**, **Podcast**) le conservent, avec **Level** à 0 % et **Air** sur Off.
- **Default** est une source à 5 m avec **Level** à 100 % : ajouter Perspective rend le son environ 14 dB plus faible. Montez la piste, ou baissez **Level**, pour compenser.
- Avec un mouvement, **Doppler** fait arriver le son d'autant plus tard que la source est loin de son point le plus proche (environ 1 s tous les 343 m à 100 %), comme dans la réalité : c'est ce retard qui varie qui produit le changement de hauteur.
- Sur une piste stéréo, **Pass-By** fait aussi passer la source de gauche à droite pendant son passage.

## Usages cinématographiques {#cinematic-uses}

- Voix hors champ : **Distant** (8 m, **Level** 50 %) ou **Very Distant** (30 m) ; ajoutez [Space](#doc/guides/space) après lui pour la pièce.
- Dispute dans la pièce voisine : **Behind Wall** (**Occl. LP** 400 Hz, 24 dB/oct, **Occl. Loss** 14 dB, une résonance à 120 Hz) ou **Next Room** (1500 Hz, 6 dB).
- Quelqu'un qui frappe et parle à la porte : **Behind Door** (900 Hz, 24 dB/oct, 8 dB, une résonance à 250 Hz).
- Une vitrine ou la vitre d'une régie : **Behind Glass** (3500 Hz, 12 dB/oct, 10 dB, une note étroite à 2200 Hz).
- À l'intérieur ou à l'extérieur d'une voiture : **Inside Vehicle**, **Outside Vehicle**.
- Masque à gaz ou astronaute : **Through Mask** (une légère coupure à 4500 Hz), **Through Helmet** (2500 Hz avec une résonance à 650 Hz à +8 dB) ; combinez-le avec un Device pour la radio.
- Narration ou podcast : **Voice Over**, **Radio Announcer**, **Podcast** (0,3 m, **Proximity** de +2 à +5 dB, niveau conservé).
- Une voiture qui passe : **Doppler** (Pass-By de 30 m à 3 m en 4,6 s) ; **Approaching** et **Moving Away** (de 25 m à 1,5 m en 4,2 s) pour une arrivée ou un départ. Réglez **Start** sur le moment voulu de la scène.
- Une oreille qui siffle après une explosion : le preset **Tinnitus** (famille Creative) utilise l'étouffement de Perspective.

## Limites {#limitations}

- Ce n'est ni une simulation de pièce ni un panoramique 3D : pas de réflexions, pas de hauteur, pas d'avant ni d'arrière. Utilisez [Space](#doc/guides/space) pour la pièce.
- **Ear** et le panoramique de Pass-By ne fonctionnent que sur les pistes stéréo ; une piste mono reste mono.
- Avec **Doppler** actif, le son arrive en retard tant que la source est loin (jusqu'à environ 1,5 s à 500 m) : le début d'un son Approaching arrive en retard, et la fin d'un son Moving Away ou Pass-By dépasse la fin de l'audio. Perspective n'a pas d'**Extend** : cette partie disparaît en fondu à la fin, sauf si un autre effet de la même chaîne, avec **Extend** actif (sur une piste du Mixer ou le Master), conserve la queue.
