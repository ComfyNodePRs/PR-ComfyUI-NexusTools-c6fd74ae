# Is Group Active - NexusTools {#is-group-active-nexustools}

Comprueba si los grupos que eliges están activados y envía la respuesta, `status` (un BOOLEAN: TRUE o FALSE), a cualquier nodo que reciba un BOOLEAN.

Úsalo para que una parte del workflow dependa de un grupo: activa o desactiva el grupo, pon en cola, y los nodos que leen `status` lo siguen.

El nodo solo **lee** los grupos. Nunca silencia (mute), pone en bypass ni activa un grupo o un nodo, y nunca mete ni saca un nodo de un
grupo. Hacer clic en un grupo del nodo solo elige qué grupo **observa**. Para activar o desactivar un grupo, usa los comandos de ComfyUI
(el menú del grupo, o los atajos de mute / bypass de sus nodos); el nodo indica entonces el nuevo estado.

## Activo {#active}

Un grupo está **activo** cuando al menos uno de sus nodos no está ni silenciado (**Never**) ni en bypass (**Bypass**). Un nodo cuenta
como parte de un grupo cuando su centro está dentro del grupo, la misma regla que usa ComfyUI. El nodo Is Group Active nunca se cuenta a
sí mismo.

| Nodos del grupo | Grupo |
| --- | --- |
| todos Always | activo |
| todos Never | inactivo |
| todos Bypass | inactivo |
| Always + Never, o Always + Bypass | activo |
| ninguno (grupo vacío) | inactivo |

`status` es TRUE cuando **todos** los grupos observados están activos, y FALSE en cuanto uno de ellos no lo está. Se lee al poner el
workflow en cola: cambia el modo de un grupo, vuelve a poner en cola y `status` lo sigue. Un grupo vacío es simplemente inactivo, nunca
un error.

## Los botones de grupo {#the-group-buttons}

![Is Group Active con dos grupos, ambos inactivos, y Selection status FALSE](asset/help/nodes/nexustools_is_group_active_01_main.webp)

Cada botón es un grupo. Muestra el título del grupo, una casilla y un contorno cuando el grupo está **observado**, y su estado actual
(**active** / **inactive**). El color del botón es solo decorativo (consulta [Apariencia](#appearance)); nunca indica el estado.

La línea bajo los botones, **Selection status → TRUE** o **FALSE**, es el valor que enviará `status` si pones en cola ahora, Inverse
incluido. Con Inverse activado, la línea termina con **(Inverse)**.

El nodo sigue a un grupo por su identificador interno, no por su título. Si cambias el nombre o el color de un grupo, sigue observado;
dos grupos con el mismo título son dos botones distintos, y un grupo eliminado simplemente desaparece del nodo.

Solo aparecen los grupos del grafo en el que está el nodo: el workflow principal, o el subgrafo que lo contiene. Los grupos de otras
pestañas de workflow nunca se leen.

## Ajustes {#settings}

El **⚙** del nodo abre su panel de ajustes. Los controles se aplican de dos maneras:

- **Groups** (All / Pick) y las casillas de Pick se aplican **al momento**: la lista del nodo cambia enseguida, sin Save, y se mantienen
  al cerrar el panel.
- **Selection**, **Inverse**, **Color mode** y **Custom color** esperan a **Save**. Hasta entonces, el nodo y la siguiente ejecución
  conservan los valores guardados, y cerrar el panel (×, Escape) descarta los cambios. Los colores se ven de antemano en los botones del
  nodo mientras el panel está abierto.

**Save as default** guarda el nodo y convierte Groups, Selection, Inverse, Color mode y Custom color en los valores iniciales de cada
nodo Is Group Active nuevo. Los grupos elegidos u observados nunca son valores por defecto: pertenecen a un workflow concreto. **Reset**
muestra tus valores por defecto guardados y **Factory reset** los de fábrica, solo para Selection, Inverse y los colores (Groups no
cambia); pulsa Save para quedártelos.

### Grupos {#groups}

- **All** (de fábrica): aparecen todos los grupos del workflow; un grupo nuevo aparece y uno eliminado desaparece.
- **Pick**: solo aparecen los grupos marcados en el panel. Sin ninguno marcado, el nodo no muestra nada y `status` es FALSE.

### Selección {#selection}

- **Free**: puedes observar cualquier número de grupos. `status` es TRUE solo cuando **todos** están activos.
- **Only one at a time** (de fábrica): un grupo como máximo. Un clic en otro grupo le pasa la selección; un clic en el observado deja
  la selección vacía.
- **Always keep one on**: exactamente un grupo, siempre que el nodo muestre alguno. Un clic en el grupo observado lo mantiene; si se
  elimina, pasa a observarse el primer grupo de la lista.

### Salida {#output}

**Inverse** invierte la respuesta una vez combinados los grupos observados: todos activos da FALSE; si no, TRUE. Cuando no se observa
nada (ningún grupo elegido, o el grupo elegido se ha eliminado), `status` es **siempre FALSE**, con Inverse o sin él.

### Apariencia {#appearance}

- **Color mode**:
  - **NexusTools**: todos los botones toman el color del ajuste **NexusTools Default Color** (Settings › NexusTools) y lo siguen.
  - **Group colors**: cada botón toma el color de su grupo en ComfyUI y lo sigue en directo.
  - **Custom**: todos los botones toman el color **Custom color**.
- **Custom color**: el color que usa Custom. Al elegir un color, Color mode pasa a Custom.

Un nodo nuevo sin valores por defecto guardados, y **Factory reset**, usan Color mode NexusTools, con el color actual del ajuste
NexusTools Default Color como Custom color. El texto sigue siendo legible sobre colores claros y oscuros, y los grupos observados
mantienen su contorno.

![El panel de ajustes de Is Group Active: Groups, Selection, Output y Appearance](asset/help/nodes/nexustools_is_group_active_02_settings.webp)

## Workflows antiguos {#older-workflows}

El nodo fija él mismo su valor interno `active`; no tiene socket para él. Un workflow creado con una versión anterior puede tener todavía
un enlace en `active`. Ese enlace se conserva y manda sobre el estado de los grupos, y un aviso lo indica al abrir el workflow. Elimina
el enlace para que el nodo vuelva a leer los grupos. Lo mismo se aplica a Is Active Group Switch.
