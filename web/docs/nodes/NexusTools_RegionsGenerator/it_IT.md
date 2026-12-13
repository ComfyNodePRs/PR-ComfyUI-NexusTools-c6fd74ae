# Regions Generator - NexusTools (Beta) {#regions-generator-nexustools-beta}

Fai generare a MiniMax H3, un modello video di IA, nuove immagini e nuovo suono per alcune parti di un video: rifai una parte alla sua stessa lunghezza, oppure sostituiscila con una più lunga.

Ti serve per correggere un momento indesiderato, provare un'altra versione di una scena o allungare un'inquadratura, anche oltre la fine originale del video.

Le parti, chiamate regioni, le disegni su Load Video. Qui ogni regione riceve il suo prompt, la sua modalità, la sua durata e il suo seed. H3 Region Conditioning trasforma ogni regione nell'input di H3, e Regions Assembler rimette le clip generate nel video.

## Beta {#beta}

Il nodo funziona, e **Continue** dà un inizio fluido (i fotogrammi prima della regione restano come sono, con un breve attacco
sonoro), ma resta in **Beta** finché non sarà provato su più girato reale:

- Il risultato dipende ancora molto dal modello, dal prompt, dal seed e dalla scena stessa.
- La continuità del suono non è garantita: passi, voci, musica e ambiente possono cambiare. Anche con l'attacco sonoro, H3 può
  inventare un suono che si adatta all'immagine ma non è quello della sorgente.

![Regions Generator in modalità Standard: una regione con le miniature First e Last Frame, il prompt, la modalità, la durata, il seed e i riferimenti](asset/help/nodes/nexustools_regions_generator_01_main_standard.webp)

## Prima di iniziare {#before-you-start}

- Imposta il widget `force_fps` di Load Video su **24**: H3 genera 24 fotogrammi al secondo, e il nodo rifiuta qualsiasi altra frequenza
  fotogrammi (lo segnala in rosso).
- La regola di Load Video dentro le regioni (**Video** Black o Keep, **Audio** Mute o Keep) decide che cosa crea H3 e quali modalità
  vengono offerte:

| Regola di Load Video | Modalità | H3 crea |
| --- | --- | --- |
| Black + Mute | Replace, Extend | immagini e suono |
| Black + Keep | Replace | le immagini; il suono originale della regione resta e guida H3 |
| Keep + Mute | Replace | solo il suono (sperimentale: H3 non ha una vera modalità dal video al suono) |
| Keep + Keep | nessuna | niente: Load Video conserva l'intera regione |

## Collegamenti {#connections}

| Socket | Cosa sono |
| --- | --- |
| `video` (input) | L'output VIDEO di Load Video. |
| `region_plan` (input) | L'output `region_plan` dello stesso Load Video: le regioni da generare e la loro regola Black / Mute. |
| `regions` (output) | Il piano e le impostazioni di ogni regione, per il Regions Assembler. |
| `seed` (output) | Il seed di ogni regione, per il seed del sampler. |
| `region_context` (output) | Tutto ciò che serve a H3 per ogni regione in un solo cavo, per H3 Region Conditioning: prompt, dimensioni, lunghezza, primo fotogramma, guide (le immagini o il suono originali che H3 deve seguire), ancora finale (il fotogramma su cui la clip deve finire) e riferimenti. |
| Altri output (Advanced) | Gli stessi elementi uno per uno: `prompt`, `first_frame`, `length`, `video_guide`, `audio_guide`, `guide_index`, `end_anchor`, `end_anchor_index`, `references`. |

**Standard / Advanced**, sulla riga di stato: Standard mostra `regions`, `seed` e `region_context`; Advanced mostra tutti gli output.
Finché un output avanzato è collegato, il nodo resta in Advanced. La riga di stato indica anche il Load Video che legge
(**Load Video #id**).

![Regions Generator in modalità Advanced: tutti gli output visibili](asset/help/nodes/nexustools_regions_generator_02_main_advanced.webp)

## Regioni {#regions}

Ogni regione ha la sua fascia: **Region #N** con i suoi tempi, le immagini **First Frame** e **Last Frame** (i fotogrammi originali
subito prima e subito dopo la regione) e la sua timeline, poi:

- **Prompt**: ciò che H3 deve creare per questa regione. Il suo socket accetta in alternativa una STRING da un altro nodo; il prompt
  scritto resta da parte per quando scolleghi il socket.
- **Mode**: **Replace** rifà la regione alla sua stessa lunghezza. **Extend** mette al posto della regione un nuovo contenuto lungo
  **Target Duration**: più lungo della regione, 15 s al massimo.
- **Last Frame Anchor** (Off | On): la clip finisce sul fotogramma originale subito dopo la regione (con Extend: dopo l'intera Target
  Duration), così si raccorda con il resto del video. Solo con Video Black, e solo dove dopo la regione c'è un fotogramma.
- **Continue** (Off | On): H3 parte dai 5 fotogrammi originali subito prima della regione invece che da uno solo, e così ne prosegue il
  movimento. Vedi [Continue](#continue).
- **Seed** e **New Seed**: una regione riceve un seed casuale (da 0 a 9007199254740991) quando le sue impostazioni vengono create. Lo
  cambiano solo il campo o **New Seed**, mai un Run. Il suo socket accetta in alternativa un INT da un altro nodo.
- **First Frame** / **Last Frame** (Original | External): collega una IMAGE al socket della riga e scegli External: quell'immagine prende
  il posto del fotogramma originale prima della regione (non con Continue), o della sua ancora finale. Un Last Frame External mette il
  Last Frame Anchor su On, anche su una regione che chiude il video: la clip finisce allora su quell'immagine, e dopo il video non si
  aggiunge nulla. Entrambi richiedono Video Black.
- **References**: socket per le immagini, i video e i suoni di riferimento di H3: fino a 9 Image, 3 Video (fotogrammi IMAGE o un VIDEO,
  ciascuno con il suo socket per la colonna sonora) e 3 Audio. Ogni riferimento collegato ha un interruttore Off | On: Off lascia il
  cavo ma esclude il riferimento da H3.

Il chevron nell'intestazione di una regione la ripiega, lasciando visibili solo l'intestazione e i socket.

## Quali regioni vengono generate {#which-regions-are-generated}

A ogni Run, una regione viene generata solo se non ha una clip conservata per le sue impostazioni attuali: non è mai stata generata,
oppure sono cambiati il prompt, il seed, la modalità, i fotogrammi sorgente o i nodi che creano le clip (modello, LoRA, sampler,
conditioning H3), oppure il suo file è stato eliminato. Tutte le altre regioni riusano la clip conservata. Se torni a un seed precedente,
ritrovi la clip di quel seed.

## Continue {#continue}

Continue richiede:

- **Video Black** e **Audio Mute** in Load Video;
- i 5 fotogrammi originali prima della regione, non coperti da un'altra regione.

Quando ne manca uno, il tooltip dell'interruttore dice quale.

Continue agisce solo sull'inizio della regione: non richiede il **Last Frame Anchor**, quindi può usarlo anche una regione che chiude il
video. Se metti Continue su On, anche l'ancora passa su On dove la regione può averla; puoi rimetterla su Off.

Quando il video ha l'audio, H3 sente anche i primi 200 ms di quei 5 fotogrammi. Di solito così l'ambiente generato resta più vicino a
quello della sorgente, ma non è garantito: H3 può comunque cambiarlo, e contano anche il prompt e il seed. Il suono della regione stessa
non viene usato.

### Impostazioni consigliate {#recommended-settings}

I risultati visivi migliori con Continue sono stati osservati a **1152×640** e **1344×768**. Configurazione testata dei nodi che seguono
il Regions Generator:

| Impostazione | Valore |
| --- | --- |
| Modello | MiniMax H3 FL2VA |
| LoRA | Nessuna |
| Steps | 15 |
| Sampler | `euler` |
| Scheduler | `simple` |
| Video shift | 12 |
| Audio shift | 3 |
| CFG | 1 |

Il seed può cambiare molto la fluidità del movimento, la sua traiettoria e le transizioni della regione, soprattutto vicino al Last Frame
Anchor: se il movimento non è fluido, prova un altro seed con **New Seed**. Sono osservazioni, non requisiti né garanzie; le risoluzioni
più basse sono consentite.

## Impostazioni {#settings}

Il pulsante **⚙** del nodo apre **Regions Generator Settings**:

- **New regions**: **Default Mode**, **Last Frame Anchor**, **Default Seed** (Random o Fixed) e **Fixed Seed**, usati quando le
  impostazioni di una regione vengono create. Extend ripiega su Replace dove la regola non prevede Extend, e l'ancora viene impostata
  solo dove una regione può averla. Le regioni già impostate conservano le loro, e **New Seed** estrae comunque un seed casuale.
- **Appearance**: il colore dei pulsanti illuminati del nodo, **Global** o **Custom**.
  - **Global**: l'impostazione **NexusTools Default Color**, seguita in tempo reale.
  - **Custom**: fai clic sul campione (il selettore colore si apre subito) e scegli un altro colore. Aprire e chiudere il selettore
    senza scegliere un colore non cambia nulla, e una modifica successiva di **Default Color** non raggiunge un nodo in Custom.
    **Use global color** ridà al nodo il colore di **Default Color**, senza cambiare quell'impostazione.
- **Node**: **Outputs** (Standard o Advanced).

**Save** applica le impostazioni a questo nodo. **Save as default** le rende anche il punto di partenza di ogni nuovo Regions Generator,
colore dei pulsanti compreso (Global, o il colore Custom). **Reset** mostra i valori predefiniti che hai salvato e **Factory reset**
quelli di fabbrica (pulsanti in Global); entrambi valgono solo quando salvi, e nessuno dei due cambia l'impostazione NexusTools Default
Color. Se chiudi il pannello con **×**, il nodo resta com'era.

![Il pannello Regions Generator Settings: New regions, Appearance (il colore dei pulsanti, Custom) e Node](asset/help/nodes/nexustools_regions_generator_03_settings.webp)
