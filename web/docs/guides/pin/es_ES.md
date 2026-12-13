# Pin {#pin}

Anclar un nodo o un grupo lo fija en su sitio, para que un clic o un arrastre involuntario no lo mueva ni le cambie el tamaño.
NexusTools añade un botón **Pin** a la propia barra de herramientas de selección de ComfyUI (la pequeña barra que aparece encima de una
selección), para que anclar los nodos y grupos seleccionados te cueste un solo clic. Donde más pasos ahorra es en los grupos:

- **Sin NexusTools:** clic derecho en el grupo → **Edit Group** → **Pin**.
- **Con NexusTools:** selecciona el grupo → haz clic en **Pin** en la barra de herramientas de selección.

NexusTools no ancla nada por sí mismo: el botón ejecuta el propio comando **Pin/Unpin Selected Items** de ComfyUI, así que el resultado
es exactamente el anclaje de ComfyUI. Funciona con cualquier nodo y grupo, sea de NexusTools o no.

![La barra de herramientas de selección con el botón Pin, el segundo empezando por la derecha](asset/help/nodes/nexustools_pin_01_main.webp)

## Cómo usarlo {#how-to-use-it}

1. Selecciona uno o varios grupos o nodos que no estén anclados.
2. Haz clic en **Pin** (el icono de la chincheta) en la barra de herramientas de selección.

El botón pasa entonces a ser [Unpin](#doc/guides/unpin), que quita el anclaje de la misma manera.

## Qué cambia {#what-changes}

Un grupo anclado no se puede mover ni redimensionar.

Un nodo anclado:

- no se puede mover ni redimensionar, ni tampoco contraer;
- muestra una marca de chincheta junto a su título;
- se queda donde está cuando se mueve el grupo que lo rodea;
- sigue funcionando como antes: sus entradas, widgets y salidas no cambian.

El anclaje se guarda en el workflow: un elemento anclado sigue anclado cuando se vuelve a abrir el workflow.

## Cuándo usarlo {#when-to-use-it}

- Fijar un grupo en su sitio con un solo clic, sin pasar por su menú contextual.
- Evitar que un nodo grande, como el Mixer o el nodo Speaker Diarization, se mueva por un clic que no ha dado en sus widgets.
- Fijar la disposición de un workflow terminado antes de compartirlo.
- Mover un grupo sin mover algunos de los nodos que contiene: ancla primero esos nodos.

## Límites {#limits}

- El botón solo aparece cuando ningún nodo o grupo seleccionado está anclado. Una selección que mezcla elementos anclados y no
  anclados no muestra ni Pin ni Unpin: el comando de ComfyUI anclaría algunos y desanclaría los demás.
- Solo se anclan nodos y grupos. Los demás elementos seleccionados, como los reroutes, no cambian.
- Los propios menús de ComfyUI se quedan como están: el menú contextual de un nodo tiene **Pin** / **Unpin**, y el de un grupo tiene
  **Edit Group** → **Pin** / **Unpin**. Con Nodes 2.0, las versiones recientes de ComfyUI no muestran Pin en el menú contextual de un
  grupo: el botón de la barra de herramientas es entonces la vía directa.

## Activarlo o desactivarlo {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (por defecto): se muestran los botones Pin y Unpin.
- **Disabled**: NexusTools no muestra ningún botón Pin ni Unpin. Los elementos ya anclados siguen anclados, y los propios menús de
  ComfyUI siguen funcionando.

El cambio se aplica al momento, sin reiniciar ComfyUI.
