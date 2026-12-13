# Clear Results - NexusTools {#clear-results-nexustools}

Borra todos los resultados que muestran los nodos NexusTools del workflow en pantalla, para que el siguiente Run los vuelva a calcular:
una diarización nueva, una conversión de voz nueva, una mezcla nueva. Úsalo cuando un resultado que ves viene de un Run anterior y
quieres empezar de nuevo sin cambiar ningún ajuste.

El nodo no tiene entradas ni salidas y nunca se ejecuta con el workflow. Colócalo en cualquier lugar del workflow y haz clic en
**CLEAR ALL RESULTS**. No se pone nada en cola: ejecuta el workflow tú mismo cuando estés listo.

## Qué se borra {#what-is-cleared}

En cada nodo NexusTools del workflow, subgrafos incluidos:

- **Speaker Diarization**: sus regiones en pantalla, sus checkpoints de Continue y Regenerate. Regenerate y Continue esperan al siguiente Run.
- **Voice Changer**: su conversión, un Generate aún no entregado, su resultado en espera.
- **Mixer**: su mezcla y lo que sus pistas muestran de un Run.
- **Preview Audio**, **Save Audio**, **Save Video**: el último resultado del reproductor. Save Video también olvida qué archivo guardó.
- **Video Compare**: el par A / B y su sesión en pausa en memoria.
- Todos los estados de Pause, Continue y **Last Run** en espera, y los resultados guardados en este navegador para recargar la página.

## Qué se conserva {#what-is-kept}

Los enlaces, los valores de los widgets, las fuentes y sus vistas previas, las regiones, las ediciones Manual del Speaker, EQ, FX,
envolventes, presets, niveles, panorama, velocidad, tono, mute, solo, Pause | Pass, Auto | Manual, los colores y ajustes de los nodos,
los modelos cargados, la caché de Regions Assembler y todos los archivos guardados en la carpeta output. Los demás workflows conservan
sus resultados.

## Cuándo se niega {#when-it-refuses}

- **Un workflow se está ejecutando o está en cola**: espera a que la cola esté vacía y vuelve a borrar.
- **El mismo workflow está abierto en otra pestaña**: ambas pestañas comparten sus resultados. Cierra una de ellas y vuelve a borrar.

La línea bajo el botón indica lo que ocurrió. Si el servidor no puede borrar los resultados, nada cambia en pantalla: inténtalo de
nuevo. Un archivo de checkpoint que no se puede eliminar al momento se elimina en el siguiente Run de ese Speaker.
