# Is Group Active - NexusTools {#is-group-active-nexustools}

Controlla se i gruppi che scegli sono accesi e invia la risposta, `status` (un BOOLEAN: TRUE o FALSE), a qualsiasi nodo che accetti un BOOLEAN.

Ti serve per far dipendere una parte del workflow da un gruppo: accendi o spegni il gruppo, metti in coda, e i nodi che leggono `status` si adeguano.

Il nodo si limita a **leggere** i gruppi. Non mette mai in mute, non bypassa e non attiva mai un gruppo o un nodo, e non sposta mai un
nodo dentro o fuori da un gruppo. Fare clic su un gruppo nel nodo sceglie solo quale gruppo **osserva**. Per accendere o spegnere un
gruppo, usa i comandi di ComfyUI (il menu del gruppo, oppure le scorciatoie mute / bypass sui suoi nodi); il nodo poi riporta il nuovo
stato.

## Attivo {#active}

Un gruppo è **attivo** quando almeno un nodo al suo interno non è né in mute (**Never**) né bypassato (**Bypass**). Un nodo conta come
interno a un gruppo quando il suo centro si trova nel gruppo, la stessa regola usata da ComfyUI. Il nodo Is Group Active non conta mai
sé stesso.

| Nodi nel gruppo | Gruppo |
| --- | --- |
| tutti Always | attivo |
| tutti Never | inattivo |
| tutti Bypass | inattivo |
| Always + Never, oppure Always + Bypass | attivo |
| nessuno (gruppo vuoto) | inattivo |

`status` è TRUE quando **ogni** gruppo osservato è attivo, e FALSE non appena uno di loro non lo è. Viene letto quando il workflow viene
messo in coda: cambia la modalità di un gruppo, rimetti in coda e `status` si adegua. Un gruppo vuoto è semplicemente inattivo, mai un
errore.

## I pulsanti dei gruppi {#the-group-buttons}

![Is Group Active che elenca due gruppi, entrambi inattivi, con Selection status FALSE](asset/help/nodes/nexustools_is_group_active_01_main.webp)

Ogni pulsante è un gruppo. Mostra il titolo del gruppo, una casella di spunta e un contorno quando il gruppo è **osservato**, e il suo
stato attuale (**active** / **inactive**). Il colore del pulsante è solo decorativo (vedi [Aspetto](#appearance)); non indica mai lo
stato.

La riga sotto i pulsanti, **Selection status → TRUE** o **FALSE**, è il valore che `status` invierà se metti in coda adesso, Inverse
compreso. Con Inverse attivo, la riga termina con **(Inverse)**.

Il nodo segue un gruppo tramite il suo id interno, non tramite il titolo. Se rinomini un gruppo o ne cambi il colore, resta osservato;
due gruppi con lo stesso titolo sono due pulsanti distinti, e un gruppo eliminato scompare semplicemente dal nodo.

Sono elencati solo i gruppi del grafo in cui si trova il nodo: il workflow principale, o il subgraph che contiene il nodo. I gruppi delle
altre schede di workflow non vengono mai letti.

## Impostazioni {#settings}

Il pulsante **⚙** del nodo apre il suo pannello delle impostazioni. I controlli si applicano in due modi:

- **Groups** (All / Pick) e le caselle di Pick si applicano **subito**: l'elenco del nodo cambia immediatamente, senza Save, e se chiudi
  il pannello restano come sono.
- **Selection**, **Inverse**, **Color mode** e **Custom color** aspettano **Save**. Fino ad allora il nodo e la prossima esecuzione
  conservano i valori salvati, e se chiudi il pannello (×, Escape) le modifiche vanno perse. Mentre il pannello è aperto, i colori si
  vedono in anteprima sui pulsanti del nodo.

**Save as default** salva il nodo, poi rende Groups, Selection, Inverse, Color mode e Custom color i valori di partenza di ogni nuovo
nodo Is Group Active. I gruppi scelti od osservati non diventano mai valori predefiniti: appartengono a un solo workflow. **Reset** mostra
i valori predefiniti che hai salvato e **Factory reset** quelli di fabbrica, solo per Selection, Inverse e i colori (Groups resta
com'è); premi Save per tenerli.

### Gruppi {#groups}

- **All** (di fabbrica): sono elencati tutti i gruppi del workflow; un gruppo nuovo compare, uno eliminato scompare.
- **Pick**: sono elencati solo i gruppi spuntati nel pannello. Se non ne spunti nessuno, il nodo non elenca nulla e `status` è FALSE.

### Selezione {#selection}

- **Free**: puoi osservare un numero qualsiasi di gruppi. `status` è TRUE solo quando sono attivi **tutti**.
- **Only one at a time** (di fabbrica): al massimo un gruppo. Se fai clic su un altro gruppo, la selezione passa a quello; se fai clic su
  quello osservato, non ne resta nessuno.
- **Always keep one on**: esattamente un gruppo, finché il nodo ne elenca almeno uno. Fare clic sul gruppo osservato lo mantiene; quando
  viene eliminato, passa sotto osservazione il primo gruppo dell'elenco.

### Output {#output}

**Inverse** capovolge la risposta dopo che i gruppi osservati sono stati combinati: tutti attivi dà FALSE, altrimenti TRUE. Quando non si
osserva nulla (nessun gruppo scelto, o il gruppo scelto è stato eliminato), `status` è **sempre FALSE**, con o senza Inverse.

### Aspetto {#appearance}

- **Color mode**:
  - **NexusTools**: ogni pulsante prende il colore dell'impostazione **NexusTools Default Color** (Settings › NexusTools) e lo segue.
  - **Group colors**: ogni pulsante prende il colore ComfyUI del suo gruppo e lo segue in tempo reale.
  - **Custom**: ogni pulsante prende il colore **Custom color**.
- **Custom color**: il colore usato da Custom. Se scegli un colore, Color mode passa su Custom.

Un nodo nuovo senza valori predefiniti salvati, e **Factory reset**, usano Color mode NexusTools, con il colore attuale di NexusTools
Default Color come Custom color. Il testo resta leggibile sui colori chiari e scuri, e i gruppi osservati restano contornati.

![Il pannello delle impostazioni di Is Group Active: Groups, Selection, Output e Appearance](asset/help/nodes/nexustools_is_group_active_02_settings.webp)

## Workflow meno recenti {#older-workflows}

Il nodo imposta da solo il suo valore interno `active`; non ha un socket per questo. Un workflow creato con una versione meno recente può
avere ancora un collegamento su `active`. Quel collegamento viene mantenuto e prevale sullo stato dei gruppi, e un avviso lo segnala
quando il workflow si apre. Rimuovi il collegamento perché il nodo torni a leggere i gruppi. Lo stesso vale per Is Active Group Switch.
