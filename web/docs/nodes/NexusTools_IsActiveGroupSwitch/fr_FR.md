# Is Active Group Switch - NexusTools {#is-active-group-switch-nexustools}

Choisissez entre deux entrées selon que les groupes que vous désignez sont activés ou non : `input_A` quand ils sont actifs, `input_B` quand ils ne le sont pas.

Servez-vous-en pour passer d'une image, d'un modèle, d'un texte ou de toute autre valeur à une autre en activant ou désactivant un groupe. La valeur choisie sort exactement comme elle est entrée : rien n'est converti ni copié.

Les groupes se choisissent et se lisent exactement comme sur [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) : mêmes boutons,
mêmes réglages ⚙ (Groups, Selection, Output, Appearance) et même règle pour un groupe **actif**. La ligne sous les boutons affiche la
réponse et l'entrée qui sera transmise si vous mettez le workflow en file d'attente maintenant, par exemple
**Selection status → TRUE → output input_A** ; avec Inverse activé, **(Inverse)** suit TRUE ou FALSE. Un lien laissé sur l'entrée
interne `active` par un ancien workflow est traité comme sur Is Group Active.

![Is Active Group Switch avec input_A, input_B et ses boutons de groupe : Selection status FALSE, output input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![Le panneau Settings de Is Active Group Switch, identique à celui de Is Group Active](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## Seule l'entrée choisie s'exécute {#only-the-chosen-input-runs}

La réponse est lue au moment où le workflow est mis en file d'attente. Seule l'entrée choisie est alors calculée : si c'est `input_A`,
les nodes qui alimentent `input_B` ne s'exécutent pas pour ce switch, et inversement. Changez l'état d'un groupe et remettez le workflow
en file d'attente : le switch suit, et l'autre branche s'exécute (ou sort du cache de ComfyUI si elle a déjà été exécutée).

Deux cas échappent au switch : un node de la branche non choisie s'exécute quand même si autre chose en a besoin (une autre sortie, ou un
node commun aux deux branches), et un résultat que ComfyUI a déjà en cache est réutilisé.

## Entrées {#inputs}

- `input_A`, `input_B` : n'importe quel type. Dès que l'une est reliée, l'autre entrée et `output` prennent son type.
- L'une comme l'autre peut rester non reliée, ou venir d'un groupe en mute : seule l'entrée choisie doit parvenir au switch. Si elle
  manque, l'exécution s'arrête sur une erreur qui la nomme, au lieu de ne rien transmettre.
