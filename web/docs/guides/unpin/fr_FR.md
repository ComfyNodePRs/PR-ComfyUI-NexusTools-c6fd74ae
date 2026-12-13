# Unpin {#unpin}

Désépingler un node ou un groupe épinglé le libère : il peut de nouveau être déplacé et redimensionné. NexusTools ajoute un bouton
**Unpin** à la barre d'outils de sélection (selection toolbox) de ComfyUI lui-même (la petite barre affichée au-dessus d'une sélection) :
vous désépinglez ainsi les nodes et groupes sélectionnés en un clic. C'est sur les groupes que le gain est le plus net :

- **Sans NexusTools :** clic droit sur le groupe → **Edit Group** → **Unpin**.
- **Avec NexusTools :** sélectionnez le groupe → cliquez sur **Unpin** dans la barre d'outils de sélection.

NexusTools ne désépingle rien lui-même : le bouton exécute la commande **Pin/Unpin Selected Items** de ComfyUI lui-même ; le résultat
est donc exactement le désépinglage de ComfyUI. Il fonctionne sur tous les nodes et groupes, NexusTools ou non.

![La barre d'outils de sélection avec le bouton Unpin, deuxième en partant de la droite](asset/help/nodes/nexustools_unpin_01_main.webp)

## Utilisation {#how-to-use-it}

1. Sélectionnez un ou plusieurs groupes ou nodes, tous épinglés (voir [Pin](#doc/guides/pin)).
2. Cliquez sur **Unpin** (l'icône d'épingle barrée) dans la barre d'outils de sélection.

Le bouton redevient alors **Pin**.

## Ce qui change {#what-changes}

Un groupe désépinglé peut de nouveau être déplacé et redimensionné.

Un node désépinglé peut de nouveau être déplacé, redimensionné et replié, perd l'icône d'épingle à côté de son titre et suit de nouveau
son groupe quand celui-ci est déplacé.

Rien d'autre ne change : les entrées, les widgets et les sorties sont conservés. Le workflow enregistre la modification :
l'élément s'ouvre désépinglé la fois suivante.

## Quand l'utiliser {#when-to-use-it}

- Libérer un groupe épinglé en un clic, sans passer par son menu contextuel.
- Réorganiser un workflow dont la disposition a été verrouillée avec Pin.
- Redimensionner un node Mixer ou Speaker Diarization épinglé.

## Limites {#limits}

- Le bouton n'apparaît que si tous les nodes ou groupes sélectionnés sont épinglés. Une sélection qui mélange éléments épinglés et non
  épinglés n'affiche ni Pin ni Unpin : la commande de ComfyUI désépinglerait certains éléments et épinglerait les autres.
- Seuls les nodes et les groupes sont désépinglés. Les autres éléments sélectionnés, comme les reroutes, ne sont pas modifiés.
- Les menus de ComfyUI lui-même restent tels quels : le menu contextuel d'un node propose **Pin** / **Unpin**, et celui d'un groupe
  **Edit Group** → **Pin** / **Unpin**. Avec Nodes 2.0, les versions récentes de ComfyUI n'affichent pas Unpin dans le menu contextuel
  d'un groupe : le bouton de la barre d'outils est alors le moyen direct.

## Activer ou désactiver {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin* :

- **Enabled** (par défaut) : les boutons Pin et Unpin sont affichés.
- **Disabled** : NexusTools n'affiche aucun bouton Pin ni Unpin. Les éléments déjà épinglés le restent ; pour les désépingler, utilisez
  les menus de ComfyUI lui-même, ou remettez le réglage sur **Enabled**.

La modification s'applique immédiatement, sans redémarrer ComfyUI.
