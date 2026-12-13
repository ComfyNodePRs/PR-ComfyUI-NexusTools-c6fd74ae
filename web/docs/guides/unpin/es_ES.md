# Unpin {#unpin}

Desanclar libera un nodo o un grupo anclado, para que puedas volver a moverlo y cambiarle el tamaño. NexusTools añade un botón **Unpin**
a la propia barra de herramientas de selección de ComfyUI (la pequeña barra que aparece encima de una selección), para que desanclar los
nodos y grupos seleccionados te cueste un solo clic. Donde más pasos ahorra es en los grupos:

- **Sin NexusTools:** clic derecho en el grupo → **Edit Group** → **Unpin**.
- **Con NexusTools:** selecciona el grupo → haz clic en **Unpin** en la barra de herramientas de selección.

NexusTools no desancla nada por sí mismo: el botón ejecuta el propio comando **Pin/Unpin Selected Items** de ComfyUI, así que el
resultado es exactamente el desanclaje de ComfyUI. Funciona con todos los nodos y grupos, sean de NexusTools o no.

![La barra de herramientas de selección con el botón Unpin, el segundo empezando por la derecha](asset/help/nodes/nexustools_unpin_01_main.webp)

## Cómo usarlo {#how-to-use-it}

1. Selecciona uno o varios grupos o nodos que estén todos anclados (consulta [Pin](#doc/guides/pin)).
2. Haz clic en **Unpin** (el icono de la chincheta tachada) en la barra de herramientas de selección.

El botón vuelve entonces a ser **Pin**.

## Qué cambia {#what-changes}

Un grupo desanclado puede volver a moverse y a redimensionarse.

Un nodo desanclado puede volver a moverse, redimensionarse y contraerse, pierde la marca de anclaje junto a su título y vuelve a moverse
con su grupo.

Nada más cambia: las entradas, los widgets y las salidas se conservan. El workflow guarda el cambio: el elemento se abre desanclado la
próxima vez.

## Cuándo usarlo {#when-to-use-it}

- Liberar un grupo anclado con un clic, sin pasar por su menú contextual.
- Reorganizar un workflow cuya disposición se bloqueó con Pin.
- Redimensionar un nodo Mixer o Speaker Diarization anclado.

## Límites {#limits}

- El botón solo se muestra cuando todos los nodos o grupos seleccionados están anclados. Una selección que mezcla elementos anclados y
  desanclados no muestra ni Pin ni Unpin: el comando de ComfyUI desanclaría unos y anclaría los otros.
- Solo se desanclan nodos y grupos. Los demás elementos seleccionados, como los reroutes, no cambian.
- Los propios menús de ComfyUI se quedan como están: el menú contextual de un nodo tiene **Pin** / **Unpin**, y el de un grupo tiene
  **Edit Group** → **Pin** / **Unpin**. Con Nodes 2.0, las versiones recientes de ComfyUI no muestran Unpin en el menú contextual de un
  grupo: el botón de la barra de herramientas es entonces la vía directa.

## Activarlo o desactivarlo {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (por defecto): se muestran los botones Pin y Unpin.
- **Disabled**: NexusTools no muestra ningún botón Pin ni Unpin. Los elementos ya anclados siguen anclados; para desanclarlos, usa los
  propios menús de ComfyUI, o vuelve a poner el ajuste en **Enabled**.

El cambio se aplica al momento, sin reiniciar ComfyUI.
