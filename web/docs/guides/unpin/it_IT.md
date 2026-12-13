# Unpin {#unpin}

Sbloccare (unpin) un nodo o un gruppo fissato lo libera, così puoi di nuovo spostarlo e ridimensionarlo. NexusTools aggiunge un pulsante
**Unpin** alla barra degli strumenti di selezione di ComfyUI (la piccola barra che compare sopra una selezione), così sblocchi i nodi e i
gruppi selezionati con un clic. Il risparmio di passaggi è maggiore sui gruppi:

- **Senza NexusTools:** clic destro sul gruppo → **Edit Group** → **Unpin**.
- **Con NexusTools:** seleziona il gruppo → fai clic su **Unpin** nella barra degli strumenti di selezione.

NexusTools non sblocca nulla da sé: il pulsante esegue il comando **Pin/Unpin Selected Items** di ComfyUI, quindi il risultato è
esattamente l'unpin di ComfyUI. Funziona su ogni nodo e gruppo, NexusTools o no.

![La barra degli strumenti di selezione con il pulsante Unpin, il secondo da destra](asset/help/nodes/nexustools_unpin_01_main.webp)

## Come usarlo {#how-to-use-it}

1. Seleziona uno o più gruppi o nodi, tutti fissati (vedi [Pin](#doc/guides/pin)).
2. Fai clic su **Unpin** (l'icona della puntina barrata) nella barra degli strumenti di selezione.

Il pulsante torna poi a essere **Pin**.

## Cosa cambia {#what-changes}

Un gruppo sbloccato può di nuovo essere spostato e ridimensionato.

Un nodo sbloccato può di nuovo essere spostato, ridimensionato e compresso, perde il simbolo della puntina accanto al titolo e torna a
spostarsi insieme al suo gruppo.

Nient'altro cambia: input, widget e output vengono mantenuti. Il workflow salva la modifica: l'elemento si riapre sbloccato la volta
successiva.

## Quando usarlo {#when-to-use-it}

- Liberare un gruppo fissato con un clic, senza passare dal suo menu del clic destro.
- Riorganizzare un workflow il cui layout è stato bloccato con Pin.
- Ridimensionare un nodo Mixer o Speaker Diarization fissato.

## Limiti {#limits}

- Il pulsante appare solo quando ogni nodo o gruppo selezionato è fissato. Una selezione che mescola elementi fissati e non fissati non
  mostra né Pin né Unpin: il comando di ComfyUI ne sbloccherebbe alcuni e fisserebbe gli altri.
- Vengono sbloccati solo nodi e gruppi. Gli altri elementi selezionati, come i Reroute, non vengono modificati.
- I menu di ComfyUI restano come sono: il menu del clic destro di un nodo contiene **Pin** / **Unpin**, quello di un gruppo **Edit Group** →
  **Pin** / **Unpin**. Con Nodes 2.0, le versioni recenti di ComfyUI non mostrano Unpin nel menu del clic destro di un gruppo: il pulsante
  della barra degli strumenti è allora il modo diretto.

## Attivarlo o disattivarlo {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (predefinito): i pulsanti Pin e Unpin sono mostrati.
- **Disabled**: NexusTools non mostra alcun pulsante Pin o Unpin. Gli elementi già fissati restano fissati; per sbloccarli, usa i menu
  di ComfyUI, oppure riporta l'impostazione su **Enabled**.

La modifica si applica subito, senza riavviare ComfyUI.
