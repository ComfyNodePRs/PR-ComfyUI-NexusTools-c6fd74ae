# Regions Assembler - NexusTools {#regions-assembler-nexustools}

Rimette nel video selezionato su [Load Video](#doc/nodes/NexusTools_LoadVideo) le clip generate da MiniMax H3, ognuna esattamente al posto della sua regione, immagini e suono, e restituisce il video ricostruito con la sua colonna sonora.

È l'ultimo passaggio di una catena [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Tutto ciò che sta fuori dalle regioni resta esattamente come lo fornisce Load Video, e le clip già create vengono riutilizzate invece di essere generate di nuovo.

![Regions Assembler non ancora collegato: i suoi input, i suoi output e la riga che chiede un Regions Generator](asset/help/nodes/nexustools_regions_assembler_01_main.webp)

## Collegamenti {#connections}

| Socket | Cos'è |
| --- | --- |
| `video` (input) | Lo stesso output `video` di Load Video collegato al Regions Generator. |
| `regions` (input) | L'output `regions` del Regions Generator: il piano e le impostazioni di ogni regione. |
| `generated_frames` (input, opzionale) | I fotogrammi H3 decodificati, un batch per ogni regione generata in questo Run (la lista della catena H3). Non viene letto quando non si genera alcuna regione. |
| `generated_audio` (input, opzionale) | Il suono finale di ogni regione generata, nello stesso ordine: direttamente dal decoder audio H3, o dopo nodi Normalize, Speaker, Voice Changer o Mixer. |
| `video` (output) | Il video ricostruito, a 24 fps, con la colonna sonora ricostruita: per [Save Video](#doc/nodes/NexusTools_SaveVideo). |
| `audio` (output) | La stessa colonna sonora ricostruita, per i nodi audio. |

Una catena tipica: `region_context` del Regions Generator → [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) → il
sampler (con il `seed` del Generator) → i decoder video e audio H3 → `generated_frames` e `generated_audio` qui.

## Sul nodo {#on-the-node}

Il nodo mostra, in sola lettura, ciò che gli invia il suo Regions Generator: **Regions Generator #id**, il numero di regioni e la durata
del risultato, poi una riga per regione con il suo numero, i tempi nella sorgente, la modalità (e i secondi aggiunti da Extend),
**Anchor** e **Continue** quando sono attivi, sopra una barra che mostra dove cade la regione nel risultato. Passa il mouse su una riga per
leggere il testo completo. Se nessun Regions Generator è collegato, la riga dice **Connect the regions output of a Regions Generator - NexusTools.**

## Clip conservate {#kept-clips}

Ogni clip generata per una regione viene **conservata** su disco, nella cartella utente di ComfyUI, sotto `__nexustools_regions`: una
cartella per clip, un file nuovo per ogni generazione, mai scritto sopra un altro. I Run successivi riutilizzano le clip: vengono generate
di nuovo solo le regioni di cui sono cambiati le impostazioni, i fotogrammi sorgente o i nodi H3 (vedi
[Quali regioni vengono generate](#doc/nodes/NexusTools_RegionsGenerator#which-regions-are-generated)).

- Un Run che non genera alcuna regione non esegue affatto la catena H3: l'intero risultato viene dalle clip conservate.
- Una clip nuova sostituisce quella usata dalla sua regione solo quando l'intera ricostruzione è riuscita. Un Run che fallisce non cambia nulla.
- **Keep Cache** decide per quanto tempo una clip resta dopo l'ultimo Run che l'ha usata: 24 ore, **48 ore** (il valore di fabbrica),
  1 settimana, 1 mese o Custom (da 1 a 8760 ore). Ogni Run che usa una clip, nuova o riutilizzata, fa ripartire il conto alla rovescia.
  Quando due Regions Assembler usano la stessa clip con impostazioni diverse, vale la durata più lunga.
- Una clip scaduta viene rimossa all'**avvio** di ComfyUI, mai durante un Run; la sua regione viene allora generata di nuovo al Run
  successivo. Le clip conservate prima di questa versione non hanno ancora una scadenza: il primo avvio dà loro 48 ore, poi vengono
  rimosse se nessun Run le usa.
- Anche eliminare a mano la cartella `__nexustools_regions`, a ComfyUI fermo, libera lo spazio.

## Impostazioni {#settings}

![Le impostazioni di Regions Assembler: Keep Cache, Current Cache Size, Flush Cache e i pulsanti](asset/help/nodes/nexustools_regions_assembler_02_settings.webp)

- **Keep Cache**: la durata di conservazione di questo nodo (vedi sopra). **Custom…** mostra un campo in ore (da 1 a 8760).
- **Current Cache Size**: la dimensione e il numero delle clip conservate da **tutti** i Regions Assembler (condividono la stessa
  cartella), letti all'apertura del pannello.
- **Flush Cache…** le rimuove tutte in una volta, dopo una conferma che ne indica numero e dimensione; **Cancel** non cambia nulla. Il
  comando viene rifiutato mentre un workflow è in esecuzione. Il pannello mostra poi che cosa è stato rimosso, o che cosa non è stato
  possibile rimuovere.
- **Reset** mostra il valore predefinito globale (*Settings › NexusTools › Regions Assembler › Default Cache Retention*), **Factory reset** 48 ore;
  nulla viene salvato prima di **Save**, che salva Keep Cache su questo nodo. **Save as default** ne fa anche il valore predefinito globale,
  con cui parte ogni nuovo Regions Assembler; i nodi esistenti conservano il proprio.

## Come viene costruito il risultato {#how-the-result-is-built}

- Fuori dalle regioni, i fotogrammi e il suono sono quelli di Load Video, intatti.
- Ogni regione prende le immagini e il suono della sua clip, oppure quelli della sorgente dove la regola di Load Video li conserva (**Keep**).
- Il suono della clip parte dal primo fotogramma della clip, quindi immagini e suono non vanno mai fuori sincrono. Un crossfade di 10 ms,
  dal lato della clip, lo fonde con il suono della sorgente.
- Il suono di una clip viene ricampionato alla frequenza di campionamento di Load Video e portato al suo numero di canali. Una sorgente
  senza suono riceve silenzio stereo.
- L'intero risultato viene tenuto in memoria: una selezione lunga a una risoluzione alta richiede molta RAM.

## Messaggi {#messages}

| Messaggio | Cosa fare |
| --- | --- |
| **connect one Load Video output and one Regions Generator.** | Collega un `video` e un `regions`. |
| **the video has N frames, the Regions Generator's plan M** | Collega lo stesso output di Load Video al Regions Generator e a questo nodo. |
| **N region(s) regenerated (...), M generated_frames received.** (o `generated_audio`) | Collega i fotogrammi e il suono della catena H3, uno per regione generata; non filtrare le sue liste. |
| **region ... has no kept result for these settings** | Esegui un Run con la catena H3 collegata, così la regione viene generata. |
| **the kept result of region ... is missing** | Il suo file è stato eliminato: la regione viene generata di nuovo al Run successivo. |
| **region ...'s clip is WxH, Load Video's selection WxH** | Dai a H3 la larghezza e l'altezza della selezione (H3 Region Conditioning le prende da `region_context`). |
| **region ...'s clip has N frames, its layout needs M** / **clip audio ends ... before its frames** | Usa il valore `length` fornito dal Regions Generator; non accorciare la clip. |

Quando H3 chiaramente non ha fatto finire una clip nuova sul suo **Last Frame Anchor**, nella console di ComfyUI compare un avviso:
verifica che H3 Region Conditioning riceva `region_context` e che il suo output `positive` arrivi al sampler.
