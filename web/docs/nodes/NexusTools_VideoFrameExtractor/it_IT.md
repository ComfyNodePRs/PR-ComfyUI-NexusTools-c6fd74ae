# Video Frame Extractor - NexusTools {#video-frame-extractor-nexustools}

Salva come file PNG i fotogrammi della **sorgente originale** di un video: il primo o l'ultimo fotogramma, quello alla testina di riproduzione, un intervallo o tutti, dall'intero video o dalle regioni disegnate su [Load Video](#doc/nodes/NexusTools_LoadVideo).

Ti serve per ottenere fermi immagine alla massima qualità: un'immagine da ritoccare, una miniatura o un'immagine Last Frame per [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator). Il pulsante **Extract** avvia subito l'esportazione, senza Queue Prompt, e i fotogrammi vengono decodificati uno alla volta, così anche un'esportazione lunga usa poca memoria. Il nodo **non ha output** (nessuna IMAGE, nessun batch di fotogrammi in memoria) e non fa nulla quando un workflow viene eseguito.

![Video Frame Extractor sulla scheda Regions: due regioni, le loro opzioni e anteprime, ed Extract](asset/help/nodes/nexustools_video_frame_extractor_01_main.webp)

## Collegamenti {#connections}

| Socket | Cos'è |
| --- | --- |
| `video` | L'output `video` di Load Video. |
| `video_frames` | L'output `video_frames` di Load Video. |
| `region_plan` | L'output `region_plan` di Load Video. Necessario per la scheda **Regions**. |

I socket indicano al nodo solo **quale Load Video seguire**: attraverso di loro non passa alcun fotogramma, e `generate_video_frames` non
serve. Per la scheda **Video** basta un solo socket; la scheda **Regions** richiede `region_plan`. Tutti i socket collegati devono
provenire dallo stesso Load Video, altrimenti Extract resta disattivato e la riga accanto indica i socket da correggere.

Il nodo segue quel Load Video **in tempo reale**, senza un Run: il file, la frequenza fotogrammi, la testina di riproduzione e le regioni.
La riga sotto il campo **Destination** mostra il file, il suo numero di fotogrammi, la sua frequenza fotogrammi e la sua durata. Se cambi il file,
sposti la testina di riproduzione o disegni una regione, il nodo si aggiorna subito, e in Load Video non viene mai riscritto nulla.

## Scheda Video {#video-tab}

Esporta dall'**intero file sorgente**, dove il fotogramma 1 è il suo primo fotogramma. Non serve alcuna regione. **FULL**, **TRIM**,
**MERGE**, **Video Black**, `force_fps`, `max_frames`, `skip_first_frames`, il ridimensionamento e i capovolgimenti vengono tutti ignorati:
ogni PNG è il fotogramma così come si trova nel file, alle dimensioni del file stesso.

## Scheda Regions {#regions-tab}

Mostra una sezione incorniciata per ogni regione disegnata in Load Video, in ordine di tempo: **Region 1**, **Region 2**..., con i suoi
fotogrammi sorgente e la sua lunghezza. Le regioni che si toccano contano come una sola, come in Load Video. Come la scheda Video, questa
scheda legge i fotogrammi della sorgente originale: FULL, TRIM, MERGE e Video Black qui non cambiano nulla.

Ogni regione ha **le proprie** opzioni, il proprio Range, le proprie anteprime, il proprio pulsante Extract e la propria cronologia delle
esportazioni, e ogni Extract esporta solo quella regione.

**Range** conta all'interno della regione, mentre **i nomi dei file e le didascalie indicano sempre il fotogramma sorgente**. Per una
regione che copre i fotogrammi sorgente da 57 a 92 (36 fotogrammi):

| Campo di Range | Fotogramma sorgente | File |
| --- | --- | --- |
| Start Frame 1 | 57 | `RG_00005_R01_range_0057.png` |
| Start Frame 3 | 59 | `RG_00005_R01_range_0059.png` |
| End Frame 5 | 61 | `RG_00005_R01_range_0061.png` |

### Quando una regione cambia {#when-a-region-changes}

| In Load Video | In questo nodo |
| --- | --- |
| Una regione viene spostata o ridimensionata | Conserva le sue opzioni. First, Last e Range puntano allora ad altri fotogrammi sorgente, le anteprime seguono e la cartella della prossima esportazione riporta i nuovi fotogrammi. |
| Una regione si sposta prima o dopo un'altra | Le regioni vengono rinumerate in ordine di tempo; le opzioni restano con la loro regione. Le prossime cartelle e i prossimi file usano il nuovo numero. |
| Una regione diventa più corta dello Start Frame di Range | Range non produce nulla per questa regione; la riga accanto a Extract lo segnala quando nessun'altra opzione indica un fotogramma. |
| Viene disegnata una regione | Parte senza nulla di selezionato. |
| Viene rimossa una regione | La sua sezione scompare; le altre regioni conservano le loro opzioni. Undo la riporta con le sue scelte. |

Un'esportazione in corso e i file già scritti non vengono mai toccati: un'esportazione usa ciò che il nodo mostrava al clic su Extract.

## Opzioni di estrazione {#extraction-options}

Seleziona una qualsiasi combinazione di opzioni; insieme formano una sola esportazione.

| Opzione | Cosa esporta | Esempio |
| --- | --- | --- |
| **First Frame** | Il primo fotogramma del video o della regione. | L'inizio pulito di un'inquadratura, come immagine di partenza. |
| **Last Frame** | L'ultimo fotogramma del video o della regione. | La fine di una clip, per proseguire da lì. |
| **All Frames** | Tutti i fotogrammi del video o della regione. | Una regione di 36 fotogrammi dà 36 PNG. |
| **Range** | I fotogrammi da **Start Frame** a **End Frame**, entrambi inclusi. | Start Frame 10 ed End Frame 12 danno 3 PNG. |
| **Playhead** | Il fotogramma alla testina di riproduzione di Load Video al clic su Extract. | Metti in pausa sull'immagine esatta che vuoi, poi premi Extract. |

Nei campi di Range, **↑** / **↓** o la rotellina del mouse (sul campo attivo) spostano di un fotogramma, e **Shift** con una freccia di
dieci; un numero scritto vale quando premi **Enter** o quando esci dal campo. I valori restano tra 1 e il numero di fotogrammi, e
End Frame non va mai prima di Start Frame.

**Playhead nella scheda Regions**: l'opzione esporta un fotogramma solo per una regione che contiene il fotogramma sorgente attuale della
testina di riproduzione. Per qualsiasi altra regione la sezione indica **Playhead (frame N) is outside this region**, e le sue altre
opzioni esportano comunque.

Un fotogramma scelto da due opzioni dà due file, uno per opzione, e viene decodificato una sola volta.

## Anteprime {#previews}

**First**, **Last**, **Start** ed **End** di Range e **Playhead** mostrano ciascuno una miniatura con il numero del suo fotogramma
sorgente, per esempio `Start · 59`. **All Frames** non mostra alcuna miniatura, solo il suo numero di fotogrammi.

Le miniature stanno in riquadri 16:9 da 160 × 90 px; un video di altro formato conserva le sue proporzioni, con delle bande attorno. Quattro
stanno su una riga alla larghezza di 720 px di un nuovo nodo; la quinta passa alla riga successiva, a meno che tu non allarghi il nodo. Un
nodo salvato più stretto conserva la sua larghezza e va a capo prima.

Le anteprime non influiscono mai sull'esportazione: ogni PNG viene scritto dalla sorgente a piena dimensione.

## Destination {#destination}

Il campo **Destination** si trova in alto nel nodo e appartiene a questo nodo. Se è vuoto, il nodo usa l'impostazione **Default Output Directory**, mostrata in
grigio nel campo, il cui valore di fabbrica è `Output`. La riga accanto a Extract mostra dove andrà la prossima esportazione.

| Cosa scrivi | Dove va |
| --- | --- |
| `Output` | La cartella di output di ComfyUI stessa. |
| `Output/Frames` o `Frames` | La cartella `Frames` al suo interno, creata se necessario. |
| `D:/Frames` | Quella cartella. Un percorso completo è accettato solo dal computer su cui gira ComfyUI. |
| `\\server\share\frames` | Quella cartella di rete (UNC), alla stessa condizione, se Windows può raggiungerla. |

**Browse…** apre la finestra di selezione cartella di Windows **sul computer su cui gira ComfyUI**, non su quello che mostra il browser,
nella destinazione attuale. Una cartella all'interno della cartella di output di ComfyUI viene scritta come `Output/...`, qualsiasi altra
con il suo percorso completo. Chiudere la finestra non cambia nulla. Se è nascosta dietro un'altra finestra, premi di nuovo **Browse…**:
passa in primo piano.

### Cartelle e nomi dei file {#folders-and-file-names}

Ogni esportazione crea **una propria cartella nuova** nella destinazione. Ogni nome di file inizia con il nome del video, seguito dalla
regione se c'è, dall'opzione e dal fotogramma sorgente:

```text
output/
├── RG_00005_VIDEO_0001/
│   ├── RG_00005_first_0001.png
│   ├── RG_00005_range_0120.png
│   ├── RG_00005_range_0121.png
│   ├── RG_00005_playhead_0200.png
│   └── RG_00005_last_0240.png
├── RG_00005_VIDEO_0002/
│   └── RG_00005_playhead_0057.png
└── RG_00005_REGION_01_0057-0092_0001/
    ├── RG_00005_R01_first_0057.png
    └── RG_00005_R01_last_0092.png
```

- `RG_00005` è il nome del file in Load Video, senza estensione. Accenti e spazi vengono conservati; solo i caratteri che Windows rifiuta
  diventano `_`.
- `VIDEO` è la scheda Video. `REGION_01_0057-0092` è Region 1 con il suo primo e il suo ultimo fotogramma sorgente.
- `R01` è il numero della regione; le opzioni sono `first`, `last`, `all`, `range` e `playhead`.
- I numeri di fotogramma partono da 1 e hanno almeno quattro cifre, di più per un video di 10.000 fotogrammi o più lungo.

**Estrarre di nuovo non sovrascrive mai nulla**: l'ultimo contatore del nome della cartella è il più alto esistente più 1, compreso quello
di un'esportazione incompleta, e un numero mancante non viene mai riempito. Se elimini la cartella con il contatore più alto, il
suo numero torna libero.

## Avanzamento, cronologia e Cancel {#progress-history-and-cancel}

Un'esportazione in corso mostra il suo avanzamento sotto il suo pulsante Extract, per esempio **Exporting 12 / 100 PNG**, con la cartella,
una barra e **Cancel**. Più esportazioni possono procedere insieme e puoi continuare a lavorare: le anteprime restano in tempo reale e nulla
di ciò che cambi influisce su un'esportazione in corso. Ogni Extract elenca le sue ultime tre esportazioni. Questa cronologia appartiene
alla pagina aperta: un ricaricamento la cancella, senza fermare un'esportazione già in corso.

**Cancel** ferma quell'esportazione; i pulsanti di annullamento della coda di ComfyUI no. I PNG già scritti vengono conservati e la cartella
riceve `_incomplete` alla fine del nome, per esempio `RG_00005_VIDEO_0003_incomplete`. Se non è stato scritto nulla, la cartella viene
rimossa. Un'esportazione non riuscita, per esempio a disco pieno, viene trattata allo stesso modo e mostra il suo errore.

### Video lunghi {#long-videos}

- La memoria resta pressoché costante, qualunque sia la lunghezza dell'esportazione: i fotogrammi vengono decodificati e scritti uno alla
  volta.
- **Lo spazio su disco non viene controllato in anticipo.** Il PNG è lossless (senza perdita) e la sua dimensione dipende dalla risoluzione e
  dall'immagine: prova prima un Range per stimare la dimensione per fotogramma.
- **All Frames** dà un file per fotogramma: un'ora a 30 fps fa 108.000 PNG in una sola cartella. Alcune applicazioni diventano lente
  nell'aprire una cartella simile.

## Impostazioni {#settings}

Il pulsante **⚙** del nodo apre **Video Frame Extractor Settings**, con una bozza del campo Destination e dei [colori delle anteprime](#preview-colors)
di questo nodo. Nulla viene salvato finché non salvi; i colori si vedono sul nodo mentre li cambi.

| Controllo | Cosa fa |
| --- | --- |
| **Browse…** | Mette nella bozza la cartella scelta, senza salvarla. |
| **Reset** | Svuota il campo Destination della bozza (una volta salvata, il nodo torna a seguire l'impostazione Default Output Directory) e vi mette i colori con cui partono i nuovi nodi. |
| **Factory reset** | Mette `Output` e i colori di fabbrica nella bozza. Nient'altro cambia. |
| **Save** | Scrive la bozza in **questo nodo** (Destination e colori), come un solo passaggio di Undo. |
| **Save as default** | Fa lo stesso, poi rende i colori della bozza quelli con cui parte ogni **nuovo** nodo, e il suo campo Destination il valore di **Default Output Directory**. Un campo Destination vuoto lascia invariato quel valore predefinito. |
| **×**, **Escape**, un clic o la rotellina all'esterno | Chiude il pannello; la bozza va persa e il nodo mostra di nuovo i propri colori. |

L'impostazione Default Output Directory si trova anche in *Settings > NexusTools > Video Frame Extractor*. Se la cambi, si aggiornano subito tutti i
nodi con il campo Destination **vuoto**. Un campo Destination impostato su un nodo non viene **mai sovrascritto**, compreso quello che **Save as default**
ha appena scritto nel nodo corrente: quel nodo lo conserva anche se in seguito il valore predefinito cambia.

## Colori delle anteprime {#preview-colors}

Cinque colori, nella sezione **Preview Colors** del pannello ⚙ del nodo, colorano le etichette delle opzioni e le didascalie delle miniature, mai
le immagini:

| Colore | Predefinito | Cosa colora |
| --- | --- | --- |
| **First Frame** | `3fcfae` | L'etichetta e la didascalia di First Frame. |
| **Last Frame** | `f2a541` | L'etichetta e la didascalia di Last Frame. |
| **Playhead** | `62c9f2` | L'etichetta e la didascalia di Playhead. |
| **Range Start** | `b9a3f5` | L'etichetta di Range e la sua didascalia Start. |
| **Range End** | `b9a3f5` | La didascalia End di Range. |

Ogni nodo ha i propri colori. Un nuovo nodo parte con i colori salvati da **Save as default**, che *Export node defaults* e *Import node defaults*
(*Settings > NexusTools > Node Defaults*) trasportano; cambiarli non cambia mai un nodo esistente. Un nodo salvato prima che questi colori
passassero nel suo pannello conserva quelli con cui era mostrato.

![Il pannello Video Frame Extractor Settings: Destination e Preview colors](asset/help/nodes/nexustools_video_frame_extractor_02_settings.webp)

## Esempi {#examples}

**Un fotogramma di un video**: collega `video` da Load Video, sposta la testina di riproduzione di Load Video sull'immagine, seleziona
**Playhead** nella scheda Video e premi **Extract**.

**L'inizio e la fine di una regione**: disegna la regione in Load Video e collega `region_plan`. Nella scheda **Regions**, seleziona
**First Frame** e **Last Frame** nella sezione di quella regione, poi premi il suo **Extract**.

**Un Range di una regione**: nella sezione di quella regione, seleziona **Range**, poi imposta Start Frame ed End Frame, contati
dall'inizio della regione. Le miniature e i nomi dei file mostrano i fotogrammi sorgente.

**Tutti i fotogrammi di un video**: seleziona **All Frames** nella scheda Video, assicurati che il disco di destinazione abbia spazio e
premi **Extract**.

**Un fotogramma modificato fuori da ComfyUI**: estrailo, modifica il PNG nel tuo editor di immagini, poi caricalo con il nodo Load Image di
ComfyUI. Per esempio, collega quel nodo al socket **First Frame** o **Last Frame** di una regione in
[Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) e scegli **External**.

## Limiti e risoluzione dei problemi {#limitations-and-troubleshooting}

- Il video deve trovarsi nella cartella di input di ComfyUI, come lo usa Load Video. I file video con frequenza fotogrammi variabile sono
  supportati: i loro fotogrammi vengono trovati tramite i timestamp.
- **Browse…** esiste solo su Windows. Viene rifiutato da un altro computer e quando ComfyUI gira come servizio di Windows. Scrivi invece la
  cartella nel campo Destination.
- Da un altro computer, il campo Destination può indicare solo una cartella all'interno della cartella di output di ComfyUI.
- Se ComfyUI stesso viene chiuso durante un'esportazione, la cartella conserva i PNG già scritti, senza `_incomplete` nel nome.

| Messaggio | Cosa fare |
| --- | --- |
| **Connect video (or another output) of a Load Video - NexusTools** | Collega un socket a Load Video. |
| **The Load Video shows no file** | Scegli un video in Load Video. |
| `<file>: not found` | Il file ha lasciato la cartella di input di ComfyUI: sceglilo di nuovo in Load Video. |
| **Regions tab unavailable: connect region_plan from the Load Video** | Collega `region_plan` dallo stesso Load Video. |
| **No region is drawn on the Load Video** | Disegna una regione o usa la scheda Video. |
| **... does not come from the Load Video #N the frames come from** | Collega tutti i socket elencati allo stesso Load Video. |
| **Check what to export** | Seleziona almeno un'opzione. |
| **The playhead is outside this region** | Sposta la testina di riproduzione nella regione o seleziona un'altra opzione. |
| **Range starts after the region's N frames** | Abbassa Start Frame. |
| **... changed on disk after the node read it** | Il file è stato sostituito: attendi che l'anteprima lo mostri di nuovo, poi premi Extract. |
| **... is accepted only from the computer ComfyUI runs on** | Usa una cartella all'interno della cartella di output di ComfyUI o lavora da quel computer. |
| **... holds a folder name Windows refuses** / **... goes outside ComfyUI's output folder** | Correggi la cartella nel campo Destination. |
| **... cannot be used** | Non è possibile creare la cartella o scrivervi: controlla il percorso, i permessi e il disco. |
