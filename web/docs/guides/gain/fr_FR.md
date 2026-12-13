# Gain {#gain}

Gain rend un son plus fort ou plus faible d'une valeur fixe, en décibels (dB). Il ne change rien d'autre : ni le timbre, ni la
dynamique, ni l'image stéréo.

Dans un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), ouvrez l'onglet **FX** de la bibliothèque (ou tapez son nom dans le
champ de recherche) et cliquez sur **Gain** : il s'ajoute à la fin de la **CHAIN**. La plupart des presets d'usine de l'onglet
**Presets** en contiennent un (voir [Usages cinématographiques](#cinematic-uses) et le [catalogue](#doc/guides/fx_catalogue)). Son
réglage se trouve dans la zone **FX** de la tranche à laquelle le FX Loader est relié, sur le [Mixer](#doc/nodes/NexusTools_Mixer) ou le
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger) : il y a son propre onglet, avec sa commande en dessous. Chaque modification
s'entend en direct. Le **?** au bout de sa ligne dans l'onglet **FX**, comme le **?** tout à droite de la rangée d'onglets de la zone
FX, ouvre cette page.

## Quand l'utiliser {#when-to-use-it}

- Ramener une chaîne d'effets au niveau du son sec (sans effet), pour que le passage sur **ON** / **OFF** compare le son et non le volume.
- Attaquer plus ou moins fort l'effet suivant : placé avant un [Compressor](#doc/guides/compressor), un [Limiter](#doc/guides/limiter)
  ou une [Saturation / Distortion](#doc/guides/saturation), il change la quantité de travail qu'ils fournissent.
- Pour équilibrer le niveau dans le temps, utilisez plutôt le [Compressor](#doc/guides/compressor). Pour le niveau d'une piste
  entière dans le mixage, le fader **Level** de la tranche, sur le [Mixer](#doc/nodes/NexusTools_Mixer).

## Réglages {#settings}

![L'onglet Gain de la zone FX d'une tranche du Mixer](asset/help/nodes/nexustools_fx_gain_01_main.webp)

- **Gain** (-24 à +24 dB, par pas de 0,1 dB ; 0 dB par défaut) : un curseur et son champ en dB. **Plus haut** : plus fort ; +6 dB
  double à peu près la hauteur de l'onde sonore. **Plus bas** : plus faible ; -6 dB la divise par deux. À **0 dB**, le son ressort
  strictement identique. Une valeur saisie hors de la plage -24 à +24 dB est refusée (le champ passe au rouge) et la valeur précédente
  est conservée.

## Comment les réglages interagissent {#how-the-settings-work-together}

- Dans une chaîne, Gain agit là où il est placé : avant un [Compressor](#doc/guides/compressor), il change la force de la compression ;
  après lui, seulement le volume du résultat.
- Gain n'a pas de profils : les commandes **Profile**, **Save Profile** et **Load Profile** des autres effets ne s'affichent pas pour
  lui. Plusieurs Gains dans une même chaîne s'additionnent, tout simplement.

## Usages cinématographiques {#cinematic-uses}

- Les presets d'usine utilisent Gain pour caler leur volume sur celui de la voix sèche : par exemple +2,5 dB dans **Walkie-Talkie**,
  +10 dB dans **AM Radio**, -3,5 dB dans **Cathedral**, -9 dB dans **Megaphone**. C'est en général le dernier effet du preset.
- Dans les presets **Processing** (**Clean Dialogue**, **Voice Over**, **Podcast**...), il se place entre le
  [Compressor](#doc/guides/compressor) et le [Limiter](#doc/guides/limiter) final : il fixe le volume final de la voix, et le Limiter
  rattrape les crêtes.

## Limites {#limitations}

- Gain ne limite jamais sa sortie : une remontée de gain peut pousser les crêtes au-delà de 0 dBFS (le niveau maximal que peut contenir
  l'audio numérique) et les faire écrêter. Faites-le suivre d'un [Limiter](#doc/guides/limiter) si le résultat ne doit pas écrêter.
- Il n'ajoute aucun retard ; l'exécution donne ce que vous avez entendu en direct.
- Les workflows et presets du Mixer enregistrés quand cet effet s'appelait **Test Gain** s'ouvrent sans changement : c'est le même
  effet, sous son nouveau nom.
