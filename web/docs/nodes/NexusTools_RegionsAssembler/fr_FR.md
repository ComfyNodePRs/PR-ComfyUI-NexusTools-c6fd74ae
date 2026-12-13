# Regions Assembler - NexusTools {#regions-assembler-nexustools}

Replacez les clips générés par MiniMax H3 dans la vidéo sélectionnée sur [Load Video](#doc/nodes/NexusTools_LoadVideo), chacun exactement à la place de sa région, image et son, et récupérez la vidéo reconstruite avec sa bande son.

C'est la dernière étape d'une chaîne [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Tout ce qui se trouve hors des régions reste exactement tel que Load Video le fournit, et les clips déjà produits sont réutilisés au lieu d'être générés de nouveau.

![Regions Assembler pas encore relié : ses entrées, ses sorties et la ligne qui demande un Regions Generator](asset/help/nodes/nexustools_regions_assembler_01_main.webp)

## Connexions {#connections}

| Socket | Ce que c'est |
| --- | --- |
| `video` (entrée) | La même sortie `video` de Load Video que celle du Regions Generator. |
| `regions` (entrée) | La sortie `regions` du Regions Generator : le plan et les réglages de chaque région. |
| `generated_frames` (entrée, optionnelle) | Les frames H3 décodées, un batch par région générée pendant ce Run (la liste de la chaîne H3). Non lue quand aucune région n'est générée. |
| `generated_audio` (entrée, optionnelle) | Le son final de chaque région générée, dans le même ordre : tout droit sorti du décodeur audio H3, ou passé par des nodes Normalize, Speaker, Voice Changer ou Mixer. |
| `video` (sortie) | La vidéo reconstruite, à 24 i/s, avec sa bande son reconstruite : pour [Save Video](#doc/nodes/NexusTools_SaveVideo). |
| `audio` (sortie) | La même bande son reconstruite, pour les nodes audio. |

Une chaîne type : `region_context` du Regions Generator → [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) → le
sampler (avec le `seed` du Generator) → les décodeurs vidéo et audio de H3 → `generated_frames` et `generated_audio` ici.

## Sur le node {#on-the-node}

Le node affiche, en lecture seule, ce que lui envoie son Regions Generator : **Regions Generator #id**, le nombre de régions et la durée
du résultat, puis une ligne par région avec son numéro, ses temps dans la source, son mode (et les secondes qu'ajoute Extend),
**Anchor** et **Continue** quand ils sont activés, au-dessus d'une barre qui montre où la région se place dans le résultat. Survolez une
ligne pour lire le texte complet. Sans Regions Generator relié, la ligne indique **Connect the regions output of a Regions Generator - NexusTools.**

## Clips conservés {#kept-clips}

Chaque clip généré pour une région est **conservé** sur le disque, dans le dossier utilisateur de ComfyUI, sous `__nexustools_regions` :
un dossier par clip, un nouveau fichier par génération, jamais écrit par-dessus un autre. Les Runs suivants réutilisent les clips :
seules les régions dont les réglages, les images source ou les nodes H3 ont changé sont générées de nouveau (voir
[Quelles régions sont générées](#doc/nodes/NexusTools_RegionsGenerator#which-regions-are-generated)).

- Un Run qui ne génère aucune région ne lance pas du tout la chaîne H3 : tout le résultat vient des clips conservés.
- Un nouveau clip ne remplace celui qu'utilise sa région qu'une fois toute la reconstruction réussie. Un Run qui échoue ne change rien.
- **Keep Cache** fixe combien de temps un clip reste après le dernier Run qui l'a utilisé : 24 heures, **48 heures** (la valeur
  d'usine), 1 semaine, 1 mois ou Custom (de 1 à 8760 heures). Chaque Run qui utilise un clip, nouveau ou réutilisé, relance son compte
  à rebours. Quand deux Regions Assembler utilisent le même clip avec des réglages différents, le plus long l'emporte.
- Un clip dont le délai est écoulé est supprimé au **démarrage** de ComfyUI, jamais pendant un Run ; sa région est alors générée de
  nouveau à son Run suivant. Les clips conservés avant cette version n'ont pas encore de délai : le premier démarrage leur donne
  48 heures, puis ils sont supprimés si aucun Run ne les utilise.
- Supprimer à la main le dossier `__nexustools_regions`, ComfyUI arrêté, libère aussi la place.

## Réglages {#settings}

![Réglages de Regions Assembler : Keep Cache, Current Cache Size, Flush Cache et les boutons](asset/help/nodes/nexustools_regions_assembler_02_settings.webp)

- **Keep Cache** : la durée de conservation propre à ce node (voir plus haut). **Custom…** affiche un champ en heures (de 1 à 8760).
- **Current Cache Size** : la taille et le nombre des clips conservés par **tous** les Regions Assembler (ils partagent un même
  dossier), lus à l'ouverture du panneau.
- **Flush Cache…** les supprime tous d'un coup, après une confirmation qui indique leur nombre et leur taille ; **Cancel** ne change
  rien. C'est refusé pendant l'exécution d'un workflow. Le panneau affiche ensuite ce qui a été supprimé, ou ce qui n'a pas pu l'être.
- **Reset** affiche la valeur par défaut globale (*Settings › NexusTools › Regions Assembler › Default Cache Retention*), **Factory
  reset** 48 heures ; rien n'est enregistré avant **Save**, qui enregistre Keep Cache sur ce node. **Save as default** en fait aussi la
  valeur par défaut globale, celle de chaque nouveau Regions Assembler ; les nodes existants gardent la leur.

## Comment le résultat est construit {#how-the-result-is-built}

- Hors des régions, les images et le son sont ceux de Load Video, intacts.
- Chaque région prend l'image et le son de son clip, ou ceux de la source là où la règle de Load Video les garde (**Keep**).
- Le son du clip démarre sur la première image du clip : l'image et le son ne se décalent jamais. Un fondu enchaîné de 10 ms, du côté
  du clip, le raccorde au son de la source.
- Le son d'un clip est rééchantillonné à la fréquence d'échantillonnage de Load Video et adapté à son nombre de canaux. Une source sans
  son reçoit un silence stéréo.
- Tout le résultat est gardé en mémoire : une longue sélection en grande taille demande beaucoup de RAM.

## Messages {#messages}

| Message | Que faire |
| --- | --- |
| **connect one Load Video output and one Regions Generator.** | Reliez un `video` et un `regions`. |
| **the video has N frames, the Regions Generator's plan M** | Reliez la même sortie de Load Video au Regions Generator et à ce node. |
| **N region(s) regenerated (...), M generated_frames received.** (ou `generated_audio`) | Reliez les frames et le son de la chaîne H3, un par région générée ; ne filtrez pas ses listes. |
| **region ... has no kept result for these settings** | Lancez un Run avec la chaîne H3 reliée, pour que la région soit générée. |
| **the kept result of region ... is missing** | Son fichier a été supprimé : la région est générée de nouveau au Run suivant. |
| **region ...'s clip is WxH, Load Video's selection WxH** | Donnez à H3 la largeur et la hauteur de la sélection (H3 Region Conditioning les prend dans `region_context`). |
| **region ...'s clip has N frames, its layout needs M** / **clip audio ends ... before its frames** | Utilisez la `length` que fournit le Regions Generator ; ne raccourcissez pas le clip. |

Quand H3 n'a manifestement pas terminé un nouveau clip sur son **Last Frame Anchor**, un avertissement s'affiche dans la console de
ComfyUI : vérifiez que H3 Region Conditioning reçoit `region_context` et que sa sortie `positive` atteint le sampler.
