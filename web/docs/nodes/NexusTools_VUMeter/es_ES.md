# VU Meter - NexusTools {#vu-meter-nexustools}

Sigue el nivel de una pista del Mixer o de una sección del Voice Changer, o de un master, en un vúmetro analógico clásico: una aguja
que oscila con el volumen del sonido mientras suena.

Conecta su entrada `source` a una de las salidas **VU** de un Mixer - NexusTools (`track_1_vu` … `track_10_vu` para una pista, `master_vu` para el master) o de un Voice Changer - NexusTools (`track_1_vu` para New voice, `track_2_vu` para Original voice, `master_vu`). Todo lo que sigue habla del «Mixer»; un Voice Changer funciona igual. El vúmetro es **solo de visualización**: no recibe audio, no guarda nada y nunca cambia el sonido. No tiene salida, así que un Run nunca lo ejecuta.

## Qué muestra {#what-it-shows}

![Un VU Meter en reposo, sin ninguna fuente VU conectada](asset/help/nodes/nexustools_vu-meter_01_main.webp)

- **Pista mono**: una esfera.
- **Pista estéreo, o el master**: dos esferas, **L** y **R**. El master de un Mixer siempre es estéreo. El master de un Voice Changer
  muestra una sola esfera mientras es dual mono (la misma señal en los dos canales), y **L** y **R** en cuanto es estéreo.

Bajo las esferas, un rótulo indica la tira de canal que se muestra (**Track 3**, **Master**). Sin nada conectado, dice
**No VU source connected** y las agujas descansan en el tope izquierdo.

El vúmetro sabe si una pista es mono o estéreo en cuanto el Mixer conoce la fuente de esa pista. Hasta entonces (todavía sin fuente, o
con una fuente que solo se conoce al ejecutar), muestra una esfera.

## Cuándo se mueve {#when-it-moves}

Las agujas se mueven mientras el Mixer **reproduce** esa tira: la reproducción del master o la de la propia pista. Marcan exactamente lo
mismo que el medidor de la tira en el Mixer, en el mismo punto: después del ajuste **Level**, las regiones, el EQ, los FX y, en una pista
estéreo, el control **Pan**. Cuando el Mixer se detiene, las agujas vuelven al reposo.

Varios vúmetros pueden mostrar la misma salida VU a la vez. Se mueven juntos y no ralentizan la reproducción del Mixer.

Igual que los medidores del propio Mixer, las agujas dejan de moverse mientras la pestaña del navegador está oculta.

## Escala {#scale}

La escala va de **−20** a **+3 VU**; la zona roja es **0 a +3**.

- **0 VU** equivale a un tono de prueba constante de **−18 dBFS** (decibelios por debajo de 0 dBFS, el nivel más alto que admite el
  audio digital), la alineación europea de radiodifusión (EBU R68). La aguja sigue el nivel medio de la tira (RMS), no sus picos breves.
- Como en un vúmetro mecánico, el recorrido de la aguja es proporcional a la amplitud de la señal, así que las marcas se apiñan hacia la
  izquierda.
- Por encima de +3 VU, la aguja se detiene justo después del final de la escala.

La aguja sube y baja a la misma velocidad: tras un cambio brusco, recorre el 99 % del camino en 300 ms. Solo se suaviza el movimiento
de la aguja; los niveles son los del propio Mixer.

## Tamaño {#size}

Redimensiona el nodo como quieras. Su altura sigue a su anchura, así que las esferas conservan su forma. Una esfera mono mantiene el
tamaño de una de las dos esferas, centrada. Solo se guarda el tamaño del nodo; después de recargar, las agujas empiezan en reposo.
