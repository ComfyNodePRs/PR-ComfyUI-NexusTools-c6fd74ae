# VU Meter - NexusTools {#vu-meter-nexustools}

Segui il livello di una traccia del Mixer o di una sezione del Voice Changer, oppure di un master, su un classico VU meter analogico:
una lancetta che oscilla con il volume del suono durante la riproduzione.

Collega il suo input `source` a uno degli output **VU** di un Mixer - NexusTools (`track_1_vu` … `track_10_vu` per una traccia, `master_vu` per il master) o di un Voice Changer - NexusTools (`track_1_vu` per New voice, `track_2_vu` per Original voice, `master_vu`). Da qui in poi la pagina parla di "Mixer"; un Voice Changer funziona allo stesso modo. Il meter è **solo di visualizzazione**: non riceve audio, non salva nulla e non modifica mai il suono. Non ha output, quindi un Run non lo esegue mai.

## Cosa mostra {#what-it-shows}

![Un VU Meter a riposo, senza sorgente VU collegata](asset/help/nodes/nexustools_vu-meter_01_main.webp)

- **Traccia mono**: un quadrante.
- **Traccia stereo, o il master**: due quadranti, **L** e **R**. Il master di un Mixer è sempre stereo. Il master di un Voice Changer
  mostra un solo quadrante finché è dual mono (lo stesso segnale su entrambi i canali), e **L** e **R** appena è stereo.

Sotto i quadranti, una didascalia indica il canale del Mixer mostrato (**Track 3**, **Master**). Se non è collegato nulla, compare
**No VU source connected** e le lancette restano a riposo sul fermo di sinistra.

Il meter sa se una traccia è mono o stereo quando il Mixer ne conosce la sorgente. Fino ad allora (nessuna sorgente, o una sorgente
nota solo al momento dell'esecuzione), mostra un solo quadrante.

## Quando si muove {#when-it-moves}

Le lancette si muovono mentre il Mixer **riproduce** quel canale: la riproduzione del master, o quella della traccia stessa. Indicano
esattamente ciò che segna il meter del canale nel Mixer, nello stesso punto: dopo **Level**, regioni, EQ, FX e, per una traccia stereo,
**Pan** del canale. Quando il Mixer si ferma, le lancette tornano a riposo.

Più meter possono mostrare lo stesso output VU contemporaneamente. Si muovono insieme e non rallentano la riproduzione del Mixer.

Come i meter del Mixer, le lancette si fermano mentre la scheda del browser è nascosta.

## Scala {#scale}

La scala va da **−20** a **+3 VU**; la zona rossa va **da 0 a +3**.

- **0 VU** corrisponde a un tono di prova costante a **−18 dBFS** (decibel sotto il fondo scala digitale, il livello più alto che un
  file può contenere): è l'allineamento europeo dei broadcaster (EBU R68). La lancetta segue il livello medio del canale (RMS), non i
  suoi picchi brevi.
- Come su un VU meter meccanico, la deviazione della lancetta è proporzionale all'ampiezza del segnale, quindi le tacche si infittiscono
  verso sinistra.
- Oltre +3 VU la lancetta si ferma appena dopo la fine della scala.

La lancetta sale e scende alla stessa velocità: dopo un cambiamento improvviso percorre il 99 % della strada in 300 ms. Solo il
movimento della lancetta è smussato; i livelli sono quelli del Mixer.

## Dimensioni {#size}

Ridimensiona liberamente il nodo. L'altezza segue la larghezza, così i quadranti mantengono la loro forma. Un quadrante mono conserva
la dimensione di uno dei due quadranti, centrato. Viene salvata solo la dimensione del nodo; dopo un ricaricamento le lancette partono
da riposo.
