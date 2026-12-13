# Regions Generator - NexusTools (Beta) {#regions-generator-nexustools-beta}

Faites générer par MiniMax H3, un modèle vidéo d'IA, de nouvelles images et un nouveau son pour des passages choisis d'une vidéo : refaites un passage à sa propre durée, ou remplacez-le par un passage plus long.

Servez-vous-en pour corriger un moment raté, essayer une autre version d'une scène ou allonger un plan, y compris au-delà de la fin d'origine de la vidéo.

Vous dessinez ces passages, appelés régions, sur Load Video. Ici, chaque région reçoit son propre prompt, son mode, sa durée et son seed. H3 Region Conditioning transforme chaque région en entrée pour H3, et Regions Assembler replace les clips générés dans la vidéo.

## Beta {#beta}

Le node fonctionne, et **Continue** donne un début fluide (les images qui précèdent la région sont gardées telles quelles, avec une
courte amorce sonore), mais il reste en **Beta** tant qu'il n'a pas été testé sur davantage d'images réelles :

- Le résultat dépend encore beaucoup du modèle, du prompt, du seed et de la scène elle-même.
- La continuité du son n'est pas garantie : les pas, les voix, la musique et l'ambiance peuvent changer. Même avec l'amorce, H3 peut
  inventer un son qui colle à l'image sans être celui de la source.

![Regions Generator en mode Standard : une région avec ses vignettes First et Last Frame, le prompt, le mode, la durée, le seed et les références](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## Avant de commencer {#before-you-start}

- Réglez le `force_fps` de Load Video sur **24** : H3 génère 24 images par seconde, et le node refuse toute autre fréquence d'images
  (il l'indique en rouge).
- La règle de Load Video à l'intérieur des régions (**Video** Black ou Keep, **Audio** Mute ou Keep) décide de ce que H3 produit et des
  modes proposés :

| Règle de Load Video | Modes | H3 produit |
| --- | --- | --- |
| Black + Mute | Replace, Extend | l'image et le son |
| Black + Keep | Replace | l'image ; le son d'origine de la région est gardé et guide H3 |
| Keep + Mute | Replace | le son seulement (expérimental : H3 n'a pas de véritable mode vidéo vers son) |
| Keep + Keep | aucun | rien : Load Video garde toute la région |

## Connexions {#connections}

| Sockets | Ce que c'est |
| --- | --- |
| `video` (entrée) | La sortie VIDEO de Load Video. |
| `region_plan` (entrée) | La sortie `region_plan` du même Load Video : les régions à générer et leur règle Black / Mute. |
| `regions` (sortie) | Le plan et les réglages de chaque région, pour le Regions Assembler. |
| `seed` (sortie) | Le seed de chaque région, pour le seed du sampler. |
| `region_context` (sortie) | Tout ce dont H3 a besoin pour chaque région, dans un seul câble, pour H3 Region Conditioning : prompt, taille, durée, première image, guides (l'image ou le son d'origine que H3 doit suivre), ancre de fin (l'image sur laquelle le clip doit se terminer) et références. |
| Autres sorties (Advanced) | Les mêmes éléments un par un : `prompt`, `first_frame`, `length`, `video_guide`, `audio_guide`, `guide_index`, `end_anchor`, `end_anchor_index`, `references`. |

**Standard / Advanced**, sur la ligne d'état : Standard affiche `regions`, `seed` et `region_context` ; Advanced affiche toutes les
sorties. Tant qu'une sortie avancée est reliée, le node reste en Advanced. La ligne d'état indique aussi le Load Video qu'il lit
(**Load Video #id**).

![Regions Generator en mode Advanced : toutes les sorties affichées](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## Régions {#regions}

Chaque région a son propre bandeau : **Region #N** avec ses temps, ses images **First Frame** et **Last Frame** (les images d'origine
juste avant et juste après elle) et sa timeline, puis :

- **Prompt** : ce que H3 doit produire pour cette région. Son socket accepte à la place un STRING venant d'un autre node ; le prompt
  saisi est conservé pour le moment où le socket n'est plus relié.
- **Mode** : **Replace** refait la région à sa propre durée. **Extend** met à la place de la région un nouveau contenu de durée
  **Target Duration** : plus long que la région, 15 s au maximum.
- **Last Frame Anchor** (Off | On) : le clip se termine sur l'image d'origine qui suit juste la région (avec Extend : après toute la
  Target Duration), pour se raccorder au reste de la vidéo. Seulement avec Video Black, et seulement s'il existe une image après la
  région.
- **Continue** (Off | On) : H3 part des 5 images d'origine qui précèdent juste la région au lieu d'une seule, et prolonge donc leur
  mouvement. Voir [Continue](#continue).
- **Seed** et **New Seed** : une région reçoit un seed aléatoire (de 0 à 9007199254740991) à la création de ses réglages. Seuls le
  champ ou **New Seed** le changent, jamais un Run. Son socket accepte à la place un INT venant d'un autre node.
- **First Frame** / **Last Frame** (Original | External) : reliez une IMAGE au socket de la ligne et choisissez External ; cette image
  remplace alors l'image d'origine qui précède la région (pas avec Continue), ou son ancre de fin. Un Last Frame en External passe le
  Last Frame Anchor sur On, même sur une région qui termine la vidéo : le clip se termine alors sur cette image, et rien n'est ajouté
  après la vidéo. Les deux demandent Video Black.
- **References** : des sockets pour les images, vidéos et sons de référence de H3 : jusqu'à 9 Image, 3 Video (des frames IMAGE ou une
  VIDEO, chacune avec son propre socket de bande son) et 3 Audio. Chaque référence reliée a un interrupteur Off | On : Off garde le
  câble mais écarte la référence de H3.

Le chevron de l'en-tête d'une région la replie sur son en-tête et ses sockets.

## Quelles régions sont générées {#which-regions-are-generated}

À chaque Run, une région n'est générée que si elle n'a pas de clip gardé pour ses réglages actuels : elle n'a jamais été générée, ou son
prompt, son seed, son mode, ses images source ou les nodes qui produisent les clips (modèle, LoRA, sampler, conditionnement H3) ont
changé, ou son fichier a été supprimé. Toutes les autres régions réutilisent leur clip gardé. Revenir à un seed précédent retrouve le
clip de ce seed.

## Continue {#continue}

Continue demande :

- **Video Black** et **Audio Mute** dans Load Video ;
- les 5 images d'origine qui précèdent la région, sans autre région par-dessus.

S'il manque l'une de ces conditions, l'info-bulle de l'interrupteur dit laquelle.

Continue n'agit que sur le début de la région : il n'a pas besoin du **Last Frame Anchor**, si bien qu'une région qui termine la vidéo
peut l'utiliser. Passer Continue sur On passe aussi l'ancre sur On là où la région peut en avoir une ; vous pouvez la remettre sur Off.

Quand la vidéo a du son, H3 entend aussi les 200 premières ms de ces 5 images. En général, l'ambiance générée reste ainsi plus proche
de celle de la source, sans garantie : H3 peut encore la modifier, et le prompt comme le seed jouent aussi. Le son de la région
elle-même n'est pas utilisé.

### Réglages recommandés {#recommended-settings}

Les meilleurs résultats visuels avec Continue ont été observés en **1152×640** et en **1344×768**. Configuration testée des nodes qui
suivent le Regions Generator :

| Réglage | Valeur |
| --- | --- |
| Modèle | MiniMax H3 FL2VA |
| LoRA | Aucun |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

Le seed peut beaucoup influer sur la fluidité du mouvement, sa trajectoire et les transitions de la région, surtout près du Last Frame
Anchor : si le mouvement n'est pas fluide, essayez un autre seed avec **New Seed**. Ce sont des observations, ni des exigences ni des
garanties ; des résolutions plus basses restent possibles.

## Réglages {#settings}

Le **⚙** du node ouvre **Regions Generator Settings** :

- **New regions** : **Default Mode**, **Last Frame Anchor**, **Default Seed** (Random ou Fixed) et **Fixed Seed**, utilisés à la
  création des réglages d'une région. Extend se rabat sur Replace là où la règle n'offre pas Extend, et l'ancre n'est activée que là
  où une région peut en avoir une. Les régions déjà réglées gardent leurs réglages, et **New Seed** tire toujours un seed aléatoire.
- **Appearance** : la couleur des boutons allumés du node, **Global** ou **Custom**.
  - **Global** : le réglage **NexusTools Default Color**, suivi en direct.
  - **Custom** : cliquez sur la pastille (le sélecteur de couleur s'ouvre aussitôt) et choisissez une autre couleur. Ouvrir puis
    fermer le sélecteur sans choisir de couleur ne change rien, et un changement ultérieur de la Default Color n'atteint pas un node
    en Custom. **Use global color** redonne au node la Default Color, sans modifier ce réglage.
- **Node** : **Outputs** (Standard ou Advanced).

**Save** applique les réglages à ce node. **Save as default** en fait aussi le point de départ de chaque nouveau Regions Generator,
couleur des boutons comprise (Global, ou la couleur Custom). **Reset** affiche vos valeurs par défaut enregistrées et **Factory reset**
les valeurs d'usine (boutons en Global) ; dans les deux cas, rien ne s'applique avant que vous enregistriez, et aucun des deux ne
modifie la NexusTools Default Color. Fermer le panneau avec **×** laisse le node tel qu'il était.

![Le panneau Regions Generator Settings : New regions, Appearance (la couleur des boutons, Custom) et Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
