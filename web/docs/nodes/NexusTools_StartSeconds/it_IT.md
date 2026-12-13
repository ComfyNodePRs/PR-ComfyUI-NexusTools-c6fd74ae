# Start Seconds - NexusTools {#start-seconds-nexustools}

Imposta un tempo di inizio in secondi, con dei pulsanti, un cursore o un campo numerico, e invialo a [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) o a [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) per scegliere da dove iniziano.

Il suo output `start_seconds` è un semplice numero (FLOAT), quindi funziona anche con qualsiasi altro input FLOAT. Nella modalità di visualizzazione **Input**, il valore può arrivare invece dal socket `value_in`. Il valore viene salvato con il workflow e inviato così com'è: il nodo non calcola nulla.

## Impostare il valore {#setting-the-value}

Il nodo mostra il valore in una di tre **modalità di visualizzazione**, da scegliere nel suo pannello ⚙:

| Modalità | Cosa mostra il nodo |
| --- | --- |
| **Buttons** (predefinita) | Pulsanti preset (di fabbrica: 0, 1, 2, 5, 10, 20 s) e un campo numerico. Il pulsante del valore attuale è evidenziato. |
| **Slider** | Un cursore e un campo numerico. |
| **Input** | Il solo campo numerico, con il socket `value_in` attivo (vedi sotto). |

In ogni modalità puoi scrivere un valore nel campo, oppure premere **Arrow Up** / **Arrow Down** nel campo per spostarti di uno **Step**
(non mentre un collegamento imposta l'output). Un valore non scende mai sotto il **Min** del pannello ⚙ (0 s come impostazione
predefinita) e non ha un limite superiore, a parte la durata del file descritta [più sotto](#when-it-feeds-a-load-audio-or-a-load-video).
I valori sono conservati al microsecondo.

![Start Seconds in modalità Buttons: i pulsanti preset e il campo numerico](asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp)

![Start Seconds in modalità Slider](asset/help/nodes/nexustools_start_seconds_02_mode_slider.webp)

![Start Seconds in modalità Input: il solo campo numerico](asset/help/nodes/nexustools_start_seconds_03_mode_input.webp)

## Il socket value_in {#the-value-in-socket}

Il nodo ha un solo socket di input, `value_in` (FLOAT), visibile in ogni modalità:

- Modalità **Input**: un valore collegato a `value_in` diventa l'output. Il campo passa in sola lettura e mostra quel valore, oppure
  resta vuoto con **at run** quando il valore si conosce solo durante l'esecuzione del workflow. Se non c'è nulla collegato, viene usato
  il campo numerico.
- Modalità **Buttons** e **Slider**: il socket è **inattivo**, e la sua etichetta lo indica. Un nuovo collegamento viene rifiutato con un
  messaggio. Un collegamento creato in modalità Input resta quando cambi modalità, non viene mai scollegato, ma viene ignorato: il nodo
  invia il proprio valore, e il nodo che alimenta il collegamento non viene eseguito per lui.

Due collegamenti vengono sempre rifiutati: quello da un [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) (un inizio e una
durata scambiati), e quello che creerebbe un ciclo (questo nodo che alimenta, direttamente o no, il nodo da cui leggerebbe). Uno Start
Seconds può leggere un altro Start Seconds.

Un Load Audio o un Load Video alimentato da un nodo in modalità Input mostra in anteprima il valore collegato quando è noto prima
dell'esecuzione (un altro nodo Seconds, un Primitive Float); altrimenti indica che la selezione viene impostata all'esecuzione. Scegliere
un altro file su quel loader non modifica mai un nodo il cui valore arriva da `value_in`.

**Workflow meno recenti.** Prima che esistesse `value_in`, un collegamento poteva essere agganciato al valore nascosto del nodo. Se quel
collegamento arriva da un FLOAT che non è un Duration Seconds e non fa parte di un ciclo, passa su `value_in` e il nodo passa alla
modalità Input: l'esecuzione dà lo stesso risultato. Ogni altro collegamento di questo tipo resta dov'era e imposta ancora l'output, e
all'apertura del workflow un messaggio indica il nodo: rimuovi il collegamento, poi collegati a `value_in` in modalità Input.

## Quando alimenta un Load Audio o un Load Video {#when-it-feeds-a-load-audio-or-a-load-video}

Quando il nodo è collegato all'input `start_seconds` di un Load Audio o di un Load Video (direttamente o tramite Reroute) e la durata del
file è nota, quella durata diventa l'intervallo del nodo (la più breve, se alimenta più loader):

- il cursore finisce lì;
- i pulsanti preset oltre quel valore sono disattivati;
- il campo non può superarla (un valore ricevuto su `value_in` viene trasmesso così com'è);
- un valore memorizzato più lungo del file viene mostrato e inviato come durata del file, ma il valore memorizzato resta, così un file più
  lungo lo ritrova.

Quando scegli un altro file sul Load Audio o sul Load Video che alimenta, il nodo torna a 0, a meno che non alimenti anche un altro di
questi loader: in quel caso resta com'è. Aprire un workflow non lo modifica mai.

Start Seconds si collega solo a un input `start_seconds` di Load Audio o Load Video: un collegamento al loro `duration_seconds` viene
rifiutato (lì usa [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds)).

## Impostazioni {#settings}

Il pannello ⚙ contiene le impostazioni proprie di questo nodo:

- **Display mode**: Buttons, Slider o Input. Si applica subito.
- **Button color**: il colore del pulsante preset selezionato, oppure **Use NexusTools default** (l'impostazione **NexusTools Default
  Color** di *Settings > NexusTools > Appearance*, seguita in tempo reale). Si applica subito.
- **Slider**: **Min**, **Max** (di fabbrica da 0 a 20 s) e **Step** (di fabbrica 0,1 s). Max vale solo finché non è nota la durata di un
  file di Load Audio / Load Video.
- **Preset buttons**: i valori dei pulsanti, nell'ordine che scegli tu. **Add** aggiunge il valore attuale del nodo; ogni riga si può
  spostare su, spostare giù o rimuovere.

**Save** applica il pannello a questo nodo. **Save as default** rende anche queste impostazioni il punto di partenza di ogni nuovo nodo
Start Seconds. **Reset** mostra i valori predefiniti che hai salvato e **Factory reset** quelli di fabbrica; entrambi lasciano come sono
la modalità di visualizzazione e il colore dei pulsanti, e nulla cambia finché non salvi. Max deve essere maggiore di Min e Step maggiore
di 0; altrimenti il pannello lo segnala e non salva.

![Il pannello delle impostazioni di Start Seconds: Display mode, Button color, Slider e Preset buttons](asset/help/nodes/nexustools_start_seconds_04_settings.webp)
