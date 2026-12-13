# Pin {#pin}

Épingler un node ou un groupe le verrouille en place : un clic ou un glisser malencontreux ne peut plus le déplacer ni le
redimensionner. NexusTools ajoute un bouton **Pin** à la barre d'outils de sélection (selection toolbox) de ComfyUI lui-même (la petite
barre affichée au-dessus d'une sélection) : vous épinglez ainsi les nodes et groupes sélectionnés en un clic. C'est sur les groupes que
le gain est le plus net :

- **Sans NexusTools :** clic droit sur le groupe → **Edit Group** → **Pin**.
- **Avec NexusTools :** sélectionnez le groupe → cliquez sur **Pin** dans la barre d'outils de sélection.

NexusTools n'épingle rien lui-même : le bouton exécute la commande **Pin/Unpin Selected Items** de ComfyUI lui-même ; le résultat
est donc exactement l'épinglage de ComfyUI. Il fonctionne sur tous les nodes et groupes, NexusTools ou non.

![La barre d'outils de sélection avec le bouton Pin, deuxième en partant de la droite](asset/help/nodes/nexustools_pin_01_main.webp)

## Utilisation {#how-to-use-it}

1. Sélectionnez un ou plusieurs groupes ou nodes non épinglés.
2. Cliquez sur **Pin** (l'icône d'épingle) dans la barre d'outils de sélection.

Le bouton devient alors [Unpin](#doc/guides/unpin), qui retire l'épinglage de la même façon.

## Ce qui change {#what-changes}

Un groupe épinglé ne peut être ni déplacé ni redimensionné.

Un node épinglé :

- ne peut être ni déplacé ni redimensionné, ni replié ;
- affiche une icône d'épingle à côté de son titre ;
- reste en place quand le groupe qui le contient est déplacé ;
- fonctionne comme avant : ses entrées, ses widgets et ses sorties ne changent pas.

L'épinglage est enregistré dans le workflow : un élément épinglé l'est toujours à la réouverture du workflow.

## Quand l'utiliser {#when-to-use-it}

- Verrouiller un groupe en un clic, sans passer par son menu contextuel.
- Éviter qu'un grand node, comme le Mixer ou Speaker Diarization, soit déplacé par un clic qui a raté ses widgets.
- Figer la disposition d'un workflow terminé avant de le partager.
- Déplacer un groupe sans déplacer certains des nodes qu'il contient : épinglez d'abord ces nodes.

## Limites {#limits}

- Le bouton n'est affiché que si aucun node ou groupe sélectionné n'est épinglé. Une sélection qui mélange des éléments épinglés et non
  épinglés n'affiche ni Pin ni Unpin : la commande de ComfyUI en épinglerait certains et désépinglerait les autres.
- Seuls les nodes et les groupes sont épinglés. Les autres éléments sélectionnés, comme les reroutes, ne sont pas modifiés.
- Les menus de ComfyUI restent inchangés : le menu contextuel d'un node propose **Pin** / **Unpin**, et celui d'un groupe **Edit Group** →
  **Pin** / **Unpin**. Avec Nodes 2.0, les versions récentes de ComfyUI n'affichent pas Pin dans le menu contextuel d'un groupe : le
  bouton de la barre d'outils est alors le moyen direct.

## Activer ou désactiver {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin* :

- **Enabled** (par défaut) : les boutons Pin et Unpin sont affichés.
- **Disabled** : NexusTools n'affiche aucun bouton Pin ou Unpin. Les éléments déjà épinglés le restent, et les menus de ComfyUI
  fonctionnent toujours.

La modification s'applique immédiatement, sans redémarrer ComfyUI.
