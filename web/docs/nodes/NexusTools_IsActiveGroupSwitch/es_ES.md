# Is Active Group Switch - NexusTools {#is-active-group-switch-nexustools}

Elige entre dos entradas según estén activados o no los grupos que eliges: `input_A` cuando están activos, `input_B` cuando no.

Úsalo para alternar entre dos imágenes, modelos, textos o cualquier otro valor activando o desactivando un grupo. El valor elegido sale exactamente como entró: nada se convierte ni se copia.

Los grupos se eligen y se leen exactamente igual que en [Is Group Active](#doc/nodes/NexusTools_IsGroupActive): los mismos botones, los mismos ajustes ⚙
(Groups, Selection, Output, Appearance) y la misma regla para **active**. La línea bajo los botones muestra la respuesta y la
entrada que se enviará si pones el workflow en cola ahora, por ejemplo **Selection status → TRUE → output input_A**; con Inverse activado,
**(Inverse)** aparece tras TRUE o FALSE. Un enlace que un workflow antiguo haya dejado en la entrada interna `active` se trata igual que
en Is Group Active.

![Is Active Group Switch con input_A, input_B y sus botones de grupo: Selection status FALSE, output input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![El panel de ajustes de Is Active Group Switch, igual que el de Is Group Active](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## Solo se ejecuta la entrada elegida {#only-the-chosen-input-runs}

La respuesta se lee cuando el workflow se pone en cola. Después solo se calcula la entrada elegida: cuando es `input_A`, los nodos que alimentan
`input_B` no se ejecutan para este switch, y viceversa. Cambia el estado de un grupo y vuelve a poner en cola: el switch lo sigue y se ejecuta la
otra rama (o sale de la caché de ComfyUI si ya se había ejecutado antes).

Hay dos casos que el switch no controla: un nodo de la rama no elegida se sigue ejecutando cuando otra cosa lo necesita (otra salida, o un nodo que comparten
ambas ramas), y se reutiliza un resultado que ComfyUI ya tenía en caché.

## Entradas {#inputs}

- `input_A`, `input_B`: cualquier tipo. En cuanto una está conectada, la otra y la salida `output` toman su tipo.
- Ambas pueden quedar sin conectar o venir de un grupo en mute: solo la elegida debe llegar al switch. Si falta la elegida, la ejecución se
  detiene con un error que la nombra, en lugar de no enviar nada.
