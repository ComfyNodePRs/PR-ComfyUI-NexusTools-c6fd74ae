# Is Group Active - NexusTools {#is-group-active-nexustools}

Vérifiez si les groupes que vous choisissez sont activés, et envoyez la réponse, `status` (un BOOLEAN : TRUE ou FALSE), à tout node qui accepte un BOOLEAN.

Servez-vous-en pour faire dépendre une partie d'un workflow d'un groupe : activez ou désactivez le groupe, mettez le workflow en file d'attente, et les nodes qui lisent `status` suivent.

Le node se contente de **lire** les groupes. Il ne met jamais en mute, en bypass ni n'active un groupe ou un node, et ne fait jamais
entrer ni sortir un node d'un groupe. Cliquer sur un groupe dans le node choisit seulement le groupe qu'il **observe**. Pour activer ou
désactiver un groupe, utilisez les commandes de ComfyUI lui-même (le menu du groupe, ou les raccourcis mute / bypass sur ses nodes) ; le
node signale alors le nouvel état.

## Actif {#active}

Un groupe est **actif** quand au moins un node qu'il contient n'est ni en mute (**Never**) ni en bypass (**Bypass**). Un node est
considéré comme dans un groupe quand son centre se trouve dans le groupe, la règle qu'applique ComfyUI. Le node Is Group Active ne se
compte jamais lui-même.

| Nodes du groupe | Groupe |
| --- | --- |
| tous en Always | actif |
| tous en Never | inactif |
| tous en Bypass | inactif |
| Always + Never, ou Always + Bypass | actif |
| aucun (groupe vide) | inactif |

`status` vaut TRUE quand **tous** les groupes observés sont actifs, et FALSE dès que l'un d'eux ne l'est pas. Il est lu au moment où le
workflow est mis en file d'attente : changez le mode d'un groupe, remettez le workflow en file d'attente, et `status` suit. Un groupe vide
est simplement inactif, jamais une erreur.

## Les boutons de groupe {#the-group-buttons}

![Is Group Active listant deux groupes, tous deux inactifs, avec Selection status FALSE](asset/help/nodes/nexustools_is_group_active_01_main.webp)

Chaque bouton correspond à un groupe. Il affiche le titre du groupe, une case cochée et un contour quand le groupe est **observé**, et son
état actuel (**active** / **inactive**). La couleur du bouton n'est qu'une décoration (voir [Appearance](#appearance)) ; elle n'indique
jamais l'état.

La ligne sous les boutons, **Selection status → TRUE** ou **FALSE**, donne la valeur que `status` enverra si vous mettez le workflow en
file d'attente maintenant, Inverse compris. Avec Inverse activé, la ligne se termine par **(Inverse)**.

Le node suit un groupe par son identifiant interne, pas par son titre. Renommer un groupe ou changer sa couleur ne l'empêche pas d'être
observé, deux groupes de même titre donnent deux boutons distincts, et un groupe supprimé disparaît simplement du node.

Seuls les groupes du graphe où se trouve le node sont listés : le workflow principal, ou le subgraph qui contient le node. Les groupes
des autres onglets de workflow ne sont jamais lus.

## Réglages {#settings}

Le **⚙** du node ouvre son panneau de réglages. Les commandes s'appliquent de deux façons :

- **Groups** (All / Pick) et les cases Pick s'appliquent **aussitôt** : la liste du node change immédiatement, sans Save, et fermer le
  panneau les conserve.
- **Selection**, **Inverse**, **Color mode** et **Custom color** attendent **Save**. D'ici là, le node et la prochaine exécution gardent
  les valeurs enregistrées, et fermer le panneau (×, **Échap**) abandonne les modifications. Les couleurs s'affichent en aperçu sur les
  boutons du node tant que le panneau est ouvert.

**Save as default** enregistre le node, puis fait de Groups, Selection, Inverse, Color mode et Custom color les valeurs de départ de
chaque nouveau node Is Group Active. Les groupes cochés ou observés ne sont jamais des valeurs par défaut : ils appartiennent à un
workflow. **Reset** affiche vos valeurs par défaut enregistrées et **Factory reset** les valeurs d'usine, pour Selection, Inverse et les
couleurs seulement (Groups reste tel quel) ; cliquez sur Save pour les garder.

### Groups {#groups}

- **All** (valeur d'usine) : tous les groupes du workflow sont listés ; un nouveau groupe apparaît, un groupe supprimé disparaît.
- **Pick** : seuls les groupes cochés dans le panneau sont listés. Si aucun n'est coché, le node ne liste rien et `status` vaut FALSE.

### Selection {#selection}

- **Free** : vous pouvez observer autant de groupes que vous voulez. `status` ne vaut TRUE que si **tous** sont actifs.
- **Only one at a time** (valeur d'usine) : un groupe au plus. Cliquer sur un autre groupe y déplace la sélection ; cliquer sur le groupe
  observé n'en laisse aucun.
- **Always keep one on** : exactement un groupe, tant que le node en liste au moins un. Cliquer sur le groupe observé le conserve ; s'il
  est supprimé, le premier groupe listé devient le groupe observé.

### Sortie {#output}

**Inverse** inverse la réponse une fois les groupes observés combinés : tous actifs donne FALSE, sinon TRUE. Quand rien n'est observé
(aucun groupe choisi, ou le groupe choisi a été supprimé), `status` vaut **toujours FALSE**, avec ou sans Inverse.

### Appearance {#appearance}

- **Color mode** :
  - **NexusTools** : chaque bouton prend la **NexusTools Default Color** (Settings › NexusTools) et la suit.
  - **Group colors** : chaque bouton prend la couleur ComfyUI de son groupe et la suit en direct.
  - **Custom** : chaque bouton prend la **Custom color**.
- **Custom color** : la couleur qu'utilise Custom. Choisir une couleur fait passer Color mode sur Custom.

Un nouveau node sans valeur par défaut enregistrée, comme **Factory reset**, utilise le Color mode NexusTools, avec la NexusTools Default
Color du moment comme Custom color. Le texte reste lisible sur les couleurs claires comme sombres, et les groupes observés restent
entourés.

![Le panneau Settings de Is Group Active : Groups, Selection, Output et Appearance](asset/help/nodes/nexustools_is_group_active_02_settings.webp)

## Anciens workflows {#older-workflows}

Le node règle lui-même sa valeur interne `active` ; il n'a pas de socket pour elle. Un workflow créé avec une version plus ancienne peut
encore avoir un lien sur `active`. Ce lien est conservé et prend le pas sur l'état des groupes, et un avertissement le signale à
l'ouverture du workflow. Supprimez le lien pour que le node lise de nouveau les groupes. Il en va de même pour Is Active Group Switch.
