# Pin {#pin}

Fissare (pin) un nodo o un gruppo lo blocca al suo posto, così un clic o un trascinamento sbagliato non può spostarlo né ridimensionarlo.
NexusTools aggiunge un pulsante **Pin** alla barra degli strumenti di selezione di ComfyUI (la piccola barra che compare sopra una
selezione), così fissi i nodi e i gruppi selezionati con un clic. Il risparmio di passaggi è maggiore sui gruppi:

- **Senza NexusTools:** clic destro sul gruppo → **Edit Group** → **Pin**.
- **Con NexusTools:** seleziona il gruppo → fai clic su **Pin** nella barra degli strumenti di selezione.

NexusTools non fissa nulla da sé: il pulsante esegue il comando **Pin/Unpin Selected Items** di ComfyUI, quindi il risultato è esattamente
il pin di ComfyUI. Funziona su ogni nodo e gruppo, di NexusTools o no.

![La barra degli strumenti di selezione con il pulsante Pin, il secondo da destra](asset/help/nodes/nexustools_pin_01_main.webp)

## Come usarlo {#how-to-use-it}

1. Seleziona uno o più gruppi o nodi non fissati.
2. Fai clic su **Pin** (l'icona della puntina) nella barra degli strumenti di selezione.

Il pulsante diventa poi [Unpin](#doc/guides/unpin), che toglie il pin allo stesso modo.

## Cosa cambia {#what-changes}

Un gruppo fissato non può essere spostato né ridimensionato.

Un nodo fissato:

- non può essere spostato né ridimensionato, e non può essere compresso;
- mostra un simbolo a forma di puntina accanto al titolo;
- resta dov'è quando il gruppo che lo contiene viene spostato;
- continua a funzionare come prima: i suoi input, widget e output non cambiano.

Il pin viene salvato nel workflow: un elemento fissato resta fissato quando il workflow viene riaperto.

## Quando usarlo {#when-to-use-it}

- Bloccare un gruppo in posizione con un clic, senza passare dal suo menu del clic destro.
- Evitare che un nodo grande, come il Mixer o Speaker Diarization, venga spostato da un clic che ha mancato i suoi widget.
- Bloccare il layout di un workflow finito prima di condividerlo.
- Spostare un gruppo senza spostare alcuni dei nodi che contiene: fissa prima quei nodi.

## Limiti {#limits}

- Il pulsante è mostrato solo quando nessun nodo o gruppo selezionato è fissato. Una selezione che mescola elementi fissati e non fissati
  non mostra né Pin né Unpin: il comando di ComfyUI ne fisserebbe alcuni e sbloccherebbe gli altri.
- Vengono fissati solo nodi e gruppi. Gli altri elementi selezionati, come i Reroute, non cambiano.
- I menu di ComfyUI restano come sono: il menu del clic destro di un nodo contiene **Pin** / **Unpin**, e quello di un gruppo
  **Edit Group** → **Pin** / **Unpin**. Con Nodes 2.0, le versioni recenti di ComfyUI non mostrano Pin nel menu del clic destro di un
  gruppo: il pulsante della barra degli strumenti è allora il modo diretto.

## Attivarlo o disattivarlo {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (predefinito): i pulsanti Pin e Unpin sono mostrati.
- **Disabled**: NexusTools non mostra alcun pulsante Pin o Unpin. Gli elementi già fissati restano fissati, e i menu di ComfyUI
  continuano a funzionare.

La modifica si applica subito, senza riavviare ComfyUI.
