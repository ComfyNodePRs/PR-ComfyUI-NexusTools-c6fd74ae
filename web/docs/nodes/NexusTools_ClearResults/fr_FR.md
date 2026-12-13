# Clear Results - NexusTools {#clear-results-nexustools}

Efface tous les résultats affichés par les nodes NexusTools du workflow à l'écran, pour que le prochain Run les recalcule : une nouvelle
diarisation, une nouvelle conversion de voix, un nouveau mixage. Utilisez-le quand un résultat affiché vient d'un Run précédent et que
vous voulez repartir de zéro sans changer de réglage.

Le node n'a ni entrée ni sortie et ne s'exécute jamais avec le workflow. Placez-le n'importe où dans le workflow et cliquez sur
**CLEAR ALL RESULTS**. Rien n'est mis en file d'attente : lancez le workflow vous-même quand vous êtes prêt.

## Ce qui est effacé {#what-is-cleared}

Pour chaque node NexusTools du workflow, sous-graphes compris :

- **Speaker Diarization** : ses régions à l'écran, ses checkpoints de Continue et de Regenerate. Regenerate et Continue attendent le prochain Run.
- **Voice Changer** : sa conversion, un Generate pas encore livré, son résultat en attente.
- **Mixer** : son mixage et ce que ses pistes montrent d'un Run.
- **Preview Audio**, **Save Audio**, **Save Video** : le dernier résultat du lecteur. Save Video oublie aussi quel fichier il a enregistré.
- **Video Compare** : la paire A / B et sa session en pause en mémoire.
- Tous les états de Pause, de Continue et de **Last Run** en attente, et les résultats gardés dans ce navigateur pour un rechargement de la page.

## Ce qui est conservé {#what-is-kept}

Les liens, les valeurs des widgets, les sources et leurs aperçus, les régions, les modifications Manual du Speaker, l'EQ, les FX, les
enveloppes, les presets, les niveaux, le pan, la vitesse, la hauteur, mute, solo, Pause | Pass, Auto | Manual, les couleurs et réglages
des nodes, les modèles chargés, le cache de Regions Assembler et tous les fichiers enregistrés dans le dossier output. Les autres
workflows gardent leurs résultats.

## Quand il refuse {#when-it-refuses}

- **Un workflow est en cours ou en file d'attente** : attendez que la file soit vide, puis effacez.
- **Le même workflow est ouvert dans un autre onglet** : les deux onglets partagent ses résultats. Fermez l'un des deux, puis effacez.

La ligne sous le bouton indique ce qui s'est passé. Si le serveur ne peut pas effacer les résultats, rien ne change à l'écran :
réessayez. Un fichier de checkpoint qui ne peut pas être supprimé tout de suite l'est au prochain Run de ce Speaker.
