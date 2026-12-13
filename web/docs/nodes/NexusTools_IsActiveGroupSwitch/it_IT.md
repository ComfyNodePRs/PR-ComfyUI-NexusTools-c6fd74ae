# Is Active Group Switch - NexusTools {#is-active-group-switch-nexustools}

Sceglie tra due input a seconda che i gruppi che indichi siano accesi: `input_A` quando sono attivi, `input_B` quando non lo sono.

Ti serve per scambiare due immagini, modelli, testi o qualsiasi altro valore accendendo o spegnendo un gruppo. Il valore scelto esce esattamente come è entrato: nulla viene convertito o copiato.

I gruppi si scelgono e si leggono esattamente come nel nodo [Is Group Active](#doc/nodes/NexusTools_IsGroupActive): gli stessi pulsanti,
le stesse impostazioni ⚙ (Groups, Selection, Output, Appearance) e la stessa regola per **active**. La riga sotto i pulsanti mostra la
risposta e l'input che verrà inviato se metti in coda adesso, per esempio **Selection status → TRUE → output input_A**; con Inverse
attivo, **(Inverse)** segue TRUE o FALSE. Un collegamento lasciato da un workflow meno recente sull'input interno `active` viene gestito
come in Is Group Active.

![Is Active Group Switch con input_A, input_B e i suoi pulsanti di gruppo: Selection status FALSE, output input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![Il pannello delle impostazioni di Is Active Group Switch, uguale a quello di Is Group Active](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## Viene eseguito solo l'input scelto {#only-the-chosen-input-runs}

La risposta viene letta quando il workflow viene messo in coda. Poi viene calcolato solo l'input scelto: quando è `input_A`, i nodi che
alimentano `input_B` non vengono eseguiti per questo switch, e viceversa. Cambia lo stato di un gruppo e rimetti in coda: lo switch si
adegua, e viene eseguito l'altro ramo (oppure arriva dalla cache di ComfyUI, se era già stato eseguito).

Due casi sfuggono al controllo dello switch: un nodo del ramo non scelto viene comunque eseguito quando serve ad altro (un altro output,
o un nodo condiviso dai due rami), e un risultato che ComfyUI ha già nella sua cache viene riutilizzato.

## Input {#inputs}

- `input_A`, `input_B`: qualsiasi tipo. Appena ne colleghi uno, l'altro input e `output` ne prendono il tipo.
- Ciascuno dei due può restare scollegato, o provenire da un gruppo in mute: solo quello scelto deve arrivare allo switch. Quando manca
  quello scelto, l'esecuzione si ferma con un errore che lo nomina, invece di non inviare nulla.
