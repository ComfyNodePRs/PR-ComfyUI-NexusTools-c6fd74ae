# Speaker Diarization - NexusTools {#speaker-diarization-nexustools}

Divide una registrazione in una traccia per parlante, fino a **quattro**, più `vocals` (solo le voci) e `non_vocals` (tutto il resto).

Usalo per isolare la voce di una persona, per esempio prima di un [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) o di un [Mixer](#doc/nodes/NexusTools_Mixer). La diarizzazione consiste nello stabilire chi parla e quando. Il nodo ha bisogno di un [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) per separare le voci dal resto del suono e di un [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) per distinguere i parlanti. Con il suo editor della forma d'onda puoi controllare il risultato, ascoltarlo e correggerlo a mano.

![Speaker Diarization in Pause: Regenerate, Continue, Manual Selection e le forme d'onda dei parlanti, della voce e della parte non vocale](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## Collegamenti {#connections}

| Input | Che cos'è |
| --- | --- |
| `separation_model` | Un modello fornito da [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel). Obbligatorio. |
| `diarization_models` | Il bundle di modelli del Diarization Models Loader. Facoltativo: non serve quando **Manual Selection** è su ON. |
| `audio` | L'audio missato da elaborare. |
| `num_speakers` | `0`: il numero di parlanti lo trova il modello. `1`-`4`: il numero lo indichi tu. |

| Output | Che cos'è |
| --- | --- |
| `speaker_1` ... `speaker_4` | Una traccia per parlante, lunga quanto l'input: la voce dentro le regioni di quel parlante, silenzio in tutto il resto. Un parlante non usato dà una traccia muta per tutta la durata. |
| `vocals` | La voce separata. |
| `non_vocals` | Tutto il resto. |
| `segments_info` | Le regioni e il modo in cui sono state ottenute (vedi [segments_info](#segments-info) più sotto). |
| `num_speakers` | Il numero di parlanti trovati (in Manual Selection: il numero di parlanti con almeno una regione, `0` se nessuno). |

Le tracce dei parlanti si ricavano sempre da `vocals`, mai dal mix originale.

## Quale modello viene eseguito {#which-model-runs}

Viene eseguito il modello attivato nel loader, che ne ammette uno solo. Se quel modello non è pronto (mancante, incompleto
o senza il suo pacchetto Python), il nodo si ferma con un errore: non ripiega mai di nascosto su un altro modello. Se nessun
modello è attivo, se ne sono attivi più di uno o se non è collegato alcun loader, l'errore lo dice.

Il modello D richiede un `num_speakers` esplicito (1-4) e non mette mai il parlato sovrapposto in due tracce: vedi
[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).

Viene caricato solo il modello che viene eseguito. Il significato degli stati è spiegato nella pagina
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status).

## Durata minima delle regioni (Minimum Region Duration) {#minimum-region-duration}

Serve a eliminare le regioni molto brevi, come un colpo di tosse o una sola parola attribuita al parlante sbagliato. È
un'impostazione del pannello ⚙ di questo Speaker (sezione **Diarization**): da 0 a 5000 ms, valore predefinito 0. Dopo la
diarizzazione viene rimossa ogni regione di parlante più corta di questo valore; una regione che dura esattamente quanto il valore
resta, e con 0 restano tutte. Nessun confine si sposta, le regioni vicine non vengono unite e le sovrapposizioni restano. Un parlante
rimasto senza regioni viene eliminato e i parlanti successivi salgono di una traccia (`speaker_3` diventa `speaker_2`, per esempio);
`num_speakers` conta allora solo quelli rimasti, e `segments_info` lo annota. La regola è la stessa per tutti i modelli: A, B, C e D.

Modificarla non cambia la forma d'onda visualizzata: premi **Save**, poi Run o Regenerate per ottenere il nuovo risultato. Un workflow
salvato prima che esistesse questa impostazione conserva il valore del suo vecchio input `min_duration_on_ms`.

## Selezione manuale (Manual Selection) {#manual-selection}

Con **Manual Selection** su ON la diarizzazione viene saltata: le regioni di ciascun parlante le disegni tu. La voce viene comunque
separata, ma nessun modello di diarizzazione viene caricato o eseguito, quindi il loader non serve. Le tracce dei parlanti si ricavano
dalla voce solo dentro le regioni che disegni. `diarization_models`, `num_speakers` e Minimum Region Duration non hanno effetto. Eccezione: appena selezioni un altro modello di diarizzazione, il Run successivo esegue la diarizzazione con esso (vedi sotto).

Quando attivi Manual Selection, le regioni visualizzate in quel momento restano come punto di partenza: così puoi correggere un
risultato automatico invece di ricominciare da zero. **Clear Regions** svuota tutte e quattro le corsie.

**Cambio del modello di diarizzazione.** Le regioni manuali ricordano il modello di diarizzazione del risultato automatico da cui sono partite. Finché quel modello resta selezionato nel Diarization Models Loader, un Run (Pause o Pass) mantiene le tue regioni. Appena selezioni un altro modello, il Run successivo esegue con esso la diarizzazione automatica, in Pause e in Pass: le tue regioni vengono sostituite solo se riesce, e allora Manual Selection si disattiva; se fallisce o viene interrotta, Manual Selection e le tue regioni restano come erano. Selezionare un modello, da solo, non cambia mai le tue regioni, e riselezionare il modello originale annulla il cambio. Le regioni disegnate senza un risultato automatico, o salvate da una versione precedente di NexusTools, non ricordano alcun modello: il Run le mantiene. **Continue** non esegue mai un modello: invia le regioni mostrate. **Regenerate** esegue sempre la diarizzazione automatica con il modello selezionato.

## Editor della forma d'onda e riproduzione {#waveform-editor-and-playback}

Dopo un'esecuzione ogni parlante ha la sua corsia, con la forma d'onda della voce e, sopra, le regioni di quel parlante.

- **I risultati automatici sono in sola lettura.** Fai clic su una regione per selezionarla e portarci la testina di riproduzione;
  passa il mouse su una regione per ascoltarla in loop.
- **Manual Selection rende le corsie modificabili:** trascina su uno spazio vuoto della corsia per creare una regione, trascinane i
  bordi per ridimensionarla, trascinane il corpo per spostarla, premi Delete per eliminare la regione selezionata, oppure scrivi i
  valori esatti di Start / End. Nella stessa corsia le regioni non possono sovrapporsi. Dopo un clic nell'editor, **Ctrl+Z** annulla
  (anche **Clear Regions**), **Ctrl+Shift+Z** o **Ctrl+Y** ripristina, e **Ctrl+C**, **Ctrl+X** e **Ctrl+V** copiano, tagliano e
  incollano la regione selezionata.
- **Play** su una corsia riproduce la traccia di quel parlante a partire dalla testina e la ripete in loop finché non metti in pausa.
  Tiene sempre conto delle tue ultime modifiche: non serve un nuovo Run.

## Pause, Pass, Regenerate e Continue {#pause-pass-regenerate-and-continue}

Questi controlli si trovano nel blocco sul nodo. Decidono quando il workflow va oltre lo Speaker; non cambiano mai ciò che il nodo
calcola.

| Controllo | Cosa fa |
| --- | --- |
| **Pause** | In un Run normale il workflow si ferma a questo nodo, così puoi controllare e modificare. Ciò che viene dopo il nodo non viene eseguito. Il risultato resta conservato per **Continue**. |
| **Pass** | Il nodo si comporta come qualsiasi altro: il workflow lo attraversa senza fermarsi. Non viene conservato alcun risultato per Continue, e non ne serve. |
| **Continue** | Solo in Pause: riprende il workflow **dopo** questo nodo a partire dal risultato in pausa, senza rieseguire lo Speaker né ciò che lo precede (vedi [Continue](#continue)). Il selettore resta su Pause. L'impostazione Regenerate Scope non ha effetto su Continue. In Pass viene proposto solo dopo una modifica in Manual Selection (vedi [Continue](#continue)). |
| **Regenerate** | Riesegue questo nodo con le impostazioni attuali, in Pause e in Pass. È disponibile solo se qualcosa è cambiato dall'ultima esecuzione riuscita del nodo, compresi i selettori del loader e, secondo [Regenerate Scope](#regenerate-scope), ciò che sta a monte. Quando non può eseguire la richiesta, ti dice perché (vedi sotto). Con Manual Selection su ON, Regenerate disattiva Manual Selection ed esegue la diarizzazione automatica. Finché è mostrato un risultato di Manual Selection, resta disponibile anche senza modifiche, per tornare alla diarizzazione automatica con il modello selezionato. Se fallisce o viene interrotto, Manual Selection e le tue regioni tornano. |

Regenerate e Continue non sono disponibili per uno Speaker dentro un subgraph; Pause e Pass lì funzionano comunque.

## Ambito di Regenerate (Regenerate Scope) {#regenerate-scope}

L'impostazione **Regenerate Scope** decide che cosa riesegue **Regenerate**. È un'impostazione di questo Speaker, nel suo pannello ⚙
(sezione **Regenerate**), salvata con il workflow (vedi [Impostazioni](#settings)). Modificarla non avvia mai nulla.

| Valore | Cosa fa Regenerate |
| --- | --- |
| **Automatic (Group / Workflow)** (predefinito) | Speaker fuori da qualsiasi gruppo: l'intero workflow, nel modo normale. Speaker dentro un gruppo utilizzabile: [Regenerate circoscritto](#scoped-regenerate). Speaker dentro un gruppo non utilizzabile: Regenerate si ferma con un messaggio. |
| **Full Workflow** | Sempre il percorso normale sull'intero workflow, che lo Speaker sia in un gruppo o no. |
| **Current Group** | Richiede un gruppo utilizzabile attorno allo Speaker e un checkpoint circoscritto. Non esegue mai l'intero workflow. |

Un *gruppo utilizzabile* è un gruppo che contiene il nodo Speaker Diarization e di cui si può determinare il confine (un percorso che
esce dal gruppo e poi vi rientra, per esempio, lo rende inutilizzabile).

**NexusTools non ripiega mai di nascosto sull'intero workflow.** Se Automatic sta usando un gruppo, oppure è selezionato Current
Group, e il Regenerate circoscritto non è possibile, NexusTools **si ferma**: un messaggio spiega perché e nulla viene messo in coda.
L'intero workflow viene eseguito solo se scegli **Full Workflow** (o se premi tu Queue Prompt).
Motivi tipici:

| Messaggio | Motivo |
| --- | --- |
| Speaker is not inside a usable group. | È selezionato Current Group e lo Speaker non è in alcun gruppo. |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | Gruppo inutilizzabile: non si riesce a determinarne il confine. |
| Speaker checkpoint is no longer available. Run the workflow again. | Checkpoint mancante: non è stato ancora catturato nulla, oppure la cattura non c'è più. |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | Confine del gruppo cambiato: i collegamenti che entrano nel gruppo non sono più quelli dell'ultima esecuzione. |
| Scoped Regenerate currently supports AUDIO group boundaries only. | Confine DATA non supportato: nel gruppo entra qualcosa che non è audio. |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | Dipendenza da DATA esterni: un nodo successivo ha bisogno di dati esterni al gruppo che non sono stati catturati. |

Gli altri messaggi seguono lo stesso schema: esegui di nuovo il workflow con Queue Prompt, poi Regenerate.

## Regenerate circoscritto {#scoped-regenerate}

Quando Regenerate è circoscritto al gruppo (uno Speaker dentro un gruppo utilizzabile, con Automatic o Current Group), non riesegue
l'intero workflow:

- L'**audio che entra nel gruppo viene catturato** a ogni Run normale (Queue Prompt). Regenerate riusa quell'audio, quindi il lavoro
  pesante a monte del gruppo (caricare, generare o elaborare l'audio) **non** viene rifatto.
- I nodi **dentro il gruppo**, Speaker compreso, vengono ricalcolati con i loro valori attuali.
- Le impostazioni che arrivano al gruppo **dall'esterno** (un modello, un numero, un selettore) restano aggiornate: se ne hai cambiata
  una, la riesecuzione usa il nuovo valore.
- **Pause:** l'esecuzione si ferma allo Speaker; ciò che viene dopo non viene eseguito. **Pass:** dopo la riesecuzione il workflow
  prosegue oltre lo Speaker.
- Se cambi solo i **dati a monte, che restano congelati** (per esempio un nuovo file sorgente o un nuovo seed prima del gruppo),
  il Regenerate circoscritto non diventa disponibile, perché riuserebbe comunque l'audio catturato. Per far entrare una modifica del
  genere serve Queue Prompt.
- Un normale **Queue Prompt aggiorna la cattura** dopo un'esecuzione riuscita. Regenerate la lascia com'è, quindi puoi ripetere
  Regenerate tutte le volte che vuoi. Dopo un ricaricamento della pagina non c'è più alcuna cattura: esegui prima il workflow una volta.
- Quando qualcosa è cambiato ma una riesecuzione circoscritta non è possibile, Regenerate resta disponibile e, se ci fai clic, ti
  spiega perché.

## Continue {#continue}

Dopo un risultato riuscito dello Speaker in **Pause**, **Continue** riusa esattamente quel risultato ed esegue solo ciò che viene
**dopo** lo Speaker. Lo Speaker, i nodi che lo precedono e l'eventuale generazione audio pesante a monte **non** vengono rieseguiti.
Continue riusa il risultato in pausa dello Speaker anche se la normale cache di esecuzione di ComfyUI non è più disponibile.

- **Solo in Pause.** Un Run o un Regenerate riuscito in Pause conserva il risultato per Continue. In **Pass** non viene conservato
  nulla per Continue: il workflow prosegue già da solo. Un'eccezione: in Pass, dopo una modifica in Manual Selection, Continue
  applica le regioni modificate alla voce dell'ultimo risultato e prosegue, senza rieseguire lo Speaker.
- **I nodi successivi restano aggiornati.** Il risultato in pausa dello Speaker non cambia, ma i nodi che vengono dopo usano i loro
  valori **attuali**. Per esempio: Pause, cambi un gain o un effetto dopo lo Speaker, Continue: lo stesso risultato dello Speaker passa
  attraverso la nuova impostazione.
- **Ripeti quanto vuoi.** Ogni Continue usa lo stesso risultato in pausa: puoi regolare i nodi successivi e premere di nuovo Continue
  senza rieseguire lo Speaker. Continue non crea mai un nuovo risultato dello Speaker.
- **Regenerate o Continue.** **Regenerate** ricalcola lo Speaker (a partire dall'ingresso del gruppo, quando è circoscritto).
  **Continue** tiene il risultato in pausa attuale e prosegue. Un Regenerate riuscito in Pause sostituisce il risultato usato dai
  Continue successivi.

### Quando non puoi usare Continue {#when-continue-cannot-be-used}

Continue riusa solo un risultato che corrisponde ancora allo Speaker. Dopo una modifica che cambierebbe il risultato dello Speaker
(un'impostazione dello Speaker, una modifica rilevante a monte o dentro il suo gruppo, un selettore del loader), il risultato
precedente non è più aggiornato. Esegui prima Regenerate (o Run) in Pause: sarà quel risultato a essere usato da Continue. Fanno
eccezione una modifica in Manual Selection o un **Clear Regions** fatti sullo stesso audio: Continue applica quelle regioni
direttamente alla voce in pausa. Vale anche quando nel frattempo è stato selezionato un altro modello di diarizzazione: Continue invia le regioni modificate e non esegue quel modello. Un risultato automatico con un altro modello selezionato non è più aggiornato: esegui prima Run o Regenerate.

**NexusTools non ripiega mai di nascosto.** Quando il risultato per Continue manca, è danneggiato, non è più aggiornato o non è stato
conservato a causa del limite descritto sotto, NexusTools **si ferma**: un messaggio spiega perché e nulla viene messo in coda. Non
riesegue lo Speaker, non riesegue ciò che sta a monte e non esegue l'intero workflow.

| Messaggio | Significato |
| --- | --- |
| No Speaker Continue checkpoint is available. | Non è stato ancora conservato nulla: esegui prima il workflow in Pause. |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | Il risultato conservato manca o è danneggiato. |
| Speaker changed. Regenerate before Continue. | Lo Speaker è cambiato dopo il suo risultato in pausa. |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | L'audio superava il [limite del checkpoint di Continue](#continue-checkpoint-limit) (qui 3 minuti). Il limite si trova nel pannello ⚙ di questo Speaker. |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | Un nodo successivo ha bisogno di dati che non fanno parte del risultato conservato. |
| Nothing after Speaker to continue. | Dopo lo Speaker non c'è alcun nodo di output. |
| Speaker preview audio is no longer available. Run the workflow again. | Continue dopo una modifica in Manual Selection in Pass: l'audio di anteprima dell'ultimo risultato non c'è più. |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | Continue dopo una modifica in Manual Selection in Pass: l'audio di anteprima non è utilizzabile. |

Gli altri messaggi seguono lo stesso schema: esegui di nuovo il workflow con Queue Prompt, poi Continue.

### Limite del checkpoint di Continue {#continue-checkpoint-limit}

Il limite del checkpoint di Continue fissa la durata massima del risultato in pausa conservato per Continue: **1 minute**,
**3 minutes** (predefinito), **5 minutes**, **10 minutes** o **20 minutes**. È un'impostazione di questo Speaker, nel suo pannello ⚙
(**Continue > Maximum audio duration**), salvata con il workflow (vedi [Impostazioni](#settings)).

- Vale **solo** per ciò che viene conservato per Continue. Non limita ciò che lo Speaker può elaborare e non cambia Regenerate.
- Un audio più lungo viene comunque elaborato normalmente; solo il risultato per Continue non viene conservato, e Continue lo segnala.
- Una modifica vale solo per le esecuzioni **future**. Esempio: con un audio di 4 minuti e il limite a 3 minuti non viene conservato
  alcun risultato per Continue. Alzare il limite a 5 minuti non lo aggiunge al risultato già esistente: esegui di nuovo Run o
  Regenerate dello Speaker in Pause, poi Continue.

### Dopo un ricaricamento o un riavvio {#after-a-reload-or-a-restart}

Il risultato per Continue appartiene alla sessione corrente della pagina. Dopo aver ricaricato la pagina, riaperto il workflow o
riavviato ComfyUI, non contarci: esegui di nuovo Run o Regenerate dello Speaker in Pause prima di Continue.

## Impostazioni {#settings}

Seleziona lo Speaker e fai clic su ⚙ nella barra degli strumenti di selezione di ComfyUI: si apre **Speaker Settings**. Queste impostazioni appartengono a **questo nodo**: vengono salvate nel
workflow insieme al nodo, e uno Speaker copiato o duplicato le porta con sé. Due Speaker possono avere impostazioni diverse.

| Sezione | Impostazioni |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration), in ms. |
| **Regenerate** | [Regenerate Scope](#regenerate-scope). |
| **Continue** | **Maximum audio duration**: il [limite del checkpoint di Continue](#continue-checkpoint-limit). |
| **Pause \| Pass** | **New node behavior**: se un nuovo Speaker parte in Pause o in Pass. Conta solo con Save as default; questo Speaker mantiene il Pause \| Pass impostato sul nodo. |
| **Notifications** | Come questo Speaker richiama la tua attenzione quando si ferma in Pause: **Global** (le impostazioni NexusTools) o **Custom**, la scelta propria di questo nodo tra **Beep** (con il suo suono) e **Beep Visual** (con il suo effetto e il suo colore, o il suo Alert Message per Center Alert), uno alla volta, oppure nessuno dei due. |
| **Waveform** | Il colore di ciascuna corsia dei parlanti e delle forme d'onda della voce e della parte non vocale, l'altezza delle corsie dei parlanti, della voce e della parte non vocale, e lo spazio **Waveform Gap** tra le corsie (da 0 a 16 px). Un nodo troppo basso per corsie più alte si allunga per contenerle. |
| **Buttons** | I colori di **Regenerate**, **Continue**, **Manual Selection** (quando è attivo) e **Clear Regions**. Pause e Pass usano i colori Pause e Pass di NexusTools (*Settings > NexusTools > Appearance*). |

Le modifiche si vedono sul nodo mentre il pannello è aperto; nulla viene conservato finché non salvi.

- **Save**: applica le impostazioni a questo Speaker. Una nuova Minimum Region Duration vale dal Run o Regenerate successivo.
- **Save as default**: salva su questo Speaker, poi fa di queste impostazioni il punto di partenza di ogni **nuovo** Speaker. Gli
  Speaker e i workflow esistenti mantengono le proprie. Le notifiche non fanno parte dei valori predefiniti: un nuovo Speaker usa Global.
- **Reset** mostra i tuoi valori predefiniti salvati. **Factory reset** mostra le impostazioni di fabbrica (e Pause). Entrambi
  riportano Notifications su Global. Nessuno dei due salva nulla da solo.
- Se chiudi il pannello in qualsiasi altro modo (×, Escape, un clic fuori), le modifiche vengono annullate.

I valori predefiniti salvati si possono esportare, importare o ripristinare in *Settings > NexusTools > Node Defaults*. Uno Speaker di
un workflow salvato prima che gli Speaker avessero impostazioni proprie si apre con le impostazioni che questa installazione usava
allora per gli Speaker. Le impostazioni salvate da una versione più recente di NexusTools vengono mostrate ma non si possono
modificare: il pannello lo segnala.

![Il pannello Speaker Settings: Diarization, Regenerate, Continue, Pause | Pass, Notifications, Waveform e Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info {#segments-info}

Una descrizione del risultato, per i nodi o gli script che la leggono. `schema_version` 1: `num_speakers_detected`, `segments`
(ciascuno con `start_sec`, `end_sec` e `speaker_index`, che parte da 0: 0 è `speaker_1`), `notes` e `source`, che vale `automatic`,
`edited` (regioni modificate e salvate hanno sostituito il risultato automatico) o `manual`.
