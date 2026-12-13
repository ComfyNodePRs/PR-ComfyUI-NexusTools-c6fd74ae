# Impostazioni di NexusTools {#nexustools-settings}

Le impostazioni globali di NexusTools si trovano nelle **Settings** di ComfyUI (l'ingranaggio in basso a sinistra), sezione
**🛠️ NexusTools**. Appartengono al tuo profilo utente di ComfyUI: non vengono mai salvate in un workflow e valgono per tutti i
workflow. Le impostazioni di un singolo nodo, invece, si trovano nel suo pannello ⚙ e vengono salvate con il workflow: vedi
[Panoramica di NexusTools](#doc/guides/overview#settings).

![La sezione NexusTools delle Settings di ComfyUI: General, Appearance, Notifications, Load Audio, Audio, Drag & Drop, Canvas, Video Frame Extractor, Node Defaults e Factory Reset](asset/help/nexustools_settings_main.webp)

Ogni modifica viene salvata subito. Salvo diversa indicazione per un'impostazione qui sotto, ha anche effetto subito, senza
ricaricare la pagina né riavviare ComfyUI.

## Generale {#general}

| Impostazione | Valori | Predefinito | Cosa fa |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | La lingua in cui si apre la Guida. Una pagina non ancora tradotta viene mostrata in inglese. Vale dalla prossima apertura della finestra della Guida. Il menu della lingua in fondo alla finestra della Guida cambia subito la lingua e aggiorna anche questa impostazione. |

## Aspetto {#appearance}

| Impostazione | Predefinito | Cosa fa |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | Il colore d'accento dell'interfaccia comune di NexusTools: i pulsanti Save e i cursori dei pannelli delle impostazioni dei nodi, ⚙ e ? della barra degli strumenti di selezione, le opzioni selezionate di alcuni nodi. I colori propri di un nodo e i suoi pulsanti d'azione mantengono i loro. |
| **NexusTools Node Header Color** | `0098fd` | Il colore della barra del titolo dei nodi NexusTools. Un colore assegnato direttamente a un nodo viene mantenuto. |
| **NexusTools Node Body Color** | `1c324d` | Il colore del corpo dei nodi NexusTools. Un colore assegnato direttamente a un nodo viene mantenuto. |
| **Pause Color** | `e56c7b` | Il colore di **Pause** in ogni controllo Pause \| Pass di NexusTools. |
| **Pass Color** | `6a8a00` | Il colore di **Pass** in ogni controllo Pause \| Pass di NexusTools. |
| **Reset Colors to Factory Defaults…** | pulsante **Reset…** | Dopo una conferma, riporta ai valori predefiniti i cinque colori qui sopra, e nient'altro. Un colore assegnato direttamente a un nodo viene mantenuto. |

Ogni colore qui, come ogni campione di colore nei pannelli ⚙ dei nodi, apre il selettore colore di NexusTools:

- Trascina nel quadrato per regolare la sfumatura e sulla barra verticale per regolare la tinta. Funzionano anche i tasti freccia (Maiusc per passi più ampi).
- Digita o incolla un valore `#RRGGBB` nel campo HEX: viene applicato solo un valore completo. Il pulsante di copia accanto copia il valore.
- **Factory colors**: 48 colori pronti, un clic ciascuno.
- **My colors**: **+** salva il colore attuale. Fai clic su un colore salvato per applicarlo; passaci sopra e fai clic sulla sua **×** per eliminarlo. My colors sono condivisi da tutti i nodi e i workflow e salvati nel tuo profilo utente di ComfyUI.
- Il pulsante di ripristino (↺) torna al colore predefinito proprio di quell'impostazione; su un nodo impostato su **Custom**, torna a **Global**.
- **Esc** torna al colore con cui il selettore si è aperto. **×**, **Invio** o un clic all'esterno lo chiude e mantiene il colore.

## Notifiche {#notifications}

**Pause notifications** decide come un nodo NexusTools che si ferma nel suo **Pause** richiama la tua attenzione: con un suono
(**Beep**) o con un segnale visivo (**Beep Visual**). Ne può essere attivo uno solo alla volta: se ne attivi uno, l'altro si
disattiva. Per impostazione predefinita sono disattivati entrambi.

| Opzione | Valori | Predefinito |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound** (con Beep) | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect** (con Beep Visual) | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color** (effetti di contorno) | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message** (Center Alert) | un testo; `{node}` viene sostituito dal nome del nodo | `{node} is waiting for your input.` |

- **▶** riproduce il suono scelto. **Custom sound** chiede un file WAV, MP3, FLAC o OGG, che viene conservato nei dati utente di
  ComfyUI (`NexusTools/sounds/`); viene riprodotto per 5 secondi al massimo.
- Il pannello ⚙ di un nodo può seguire queste impostazioni (**Global**) o averne di proprie (**Custom**).
- Una modifica vale dal Pause successivo.

## Load Audio {#load-audio}

| Impostazione | Valori | Predefinito | Cosa fa |
| --- | --- | --- | --- |
| **Waveform Color** | un colore | `6fb3ff` | Il colore della forma d'onda di ogni nodo Load Audio, Preview Audio e Save Audio impostato su **Global**. Il pannello ⚙ di ciascuno di questi nodi può invece dargli un colore proprio (**Custom**). |
| **Reset Waveform Color to Factory Default…** | pulsante **Reset…** | | Dopo una conferma, riporta **Waveform Color** a `6fb3ff`, e nient'altro. Un nodo con un colore proprio lo mantiene. |
| **Default Output Mode** | Standard, Advanced | Standard | Gli output che mostra un **nuovo** [Load Audio](#doc/nodes/NexusTools_LoadAudio): Standard, `audio` e `filename`; Advanced, tutti gli output. I nodi esistenti mantengono la propria modalità. |

## Audio {#audio}

| Impostazione | Valori | Predefinito | Cosa fa |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | La frequenza di campionamento a cui lavora ogni [Mixer](#doc/nodes/NexusTools_Mixer), sia in riproduzione sia durante l'esecuzione. L'audio a un'altra frequenza viene convertito quando entra nel Mixer, e gli output del Mixer sono a questa frequenza. 96 kHz richiede più CPU e memoria. Una modifica riavvia la riproduzione in tempo reale del Mixer; un'esecuzione usa il valore impostato nel momento in cui viene messa in coda. |

## Video Frame Extractor {#video-frame-extractor}

Per i nodi [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor).

| Impostazione | Valori | Predefinito | Cosa fa |
| --- | --- | --- | --- |
| **Default Output Directory** | una cartella | `Output` | Dove esporta un nodo con Destination vuoto: `Output` (la cartella di output di ComfyUI stessa), una cartella al suo interno, come `Output/Frames` o semplicemente `Frames`, oppure un percorso completo. ComfyUI accetta un percorso completo solo dal computer su cui gira. Ogni esportazione vi crea la propria cartella numerata. Un Destination impostato su un nodo non viene mai cambiato. |

I colori delle anteprime sono propri di ogni nodo, nel suo pannello ⚙ (vedi [Colori delle anteprime](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors)).

## Regions Assembler {#regions-assembler}

Per i nodi [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler), che conservano su disco ogni clip H3 generata perché i Run
successivi possano riusarla.

| Impostazione | Valori | Predefinito | Cosa fa |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | Per quanto tempo un **nuovo** Regions Assembler conserva una clip generata dopo l'ultimo Run che l'ha usata. I nodi esistenti mantengono il proprio **Keep Cache**, impostato nel loro pannello ⚙. Una clip scaduta viene eliminata all'avvio di ComfyUI. |
| **Custom Cache Retention (hours)** | da 1 a 8760 (un anno) | 48 | Il numero di ore usato quando Default Cache Retention è su **Custom…**. |

Anche il **Save as default** di un Regions Assembler scrive queste due impostazioni.

## Drag & Drop {#drag-drop}

Che cosa viene creato quando rilasci un file su un punto vuoto del canvas. Un'impostazione per tipo di file: **Image**, **Video** e
**Audio**. Ognuna è su **Original behavior** per impostazione predefinita: il comportamento normale di ComfyUI (un file che contiene
un workflow apre quel workflow).

| Impostazione | Valori |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- Con un loader scelto, ogni file rilasciato riceve il proprio nodo (più immagini: un nodo ciascuna), anche un file che contiene un
  workflow. Tieni premuto **Ctrl** mentre rilasci **un solo** file per aprire invece il suo workflow.
- Un loader non installato viene sostituito dal loader di ComfyUI per quel tipo di file. Lo stesso vale per un loader VHS che riceve
  un file che non sa leggere (VHS legge video MP4, WebM e MKV, e audio MP3, WAV e Ogg).
- L'impostazione viene letta a ogni rilascio.

## Canvas {#canvas}

| Impostazione | Valori | Predefinito | Cosa fa |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | Mostra il pulsante [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) di NexusTools nella barra degli strumenti di selezione di ComfyUI. Disabled nasconde il pulsante. Gli elementi già fissati restano fissati, e il Pin / Unpin di ComfyUI (menu del clic destro) non cambia. |

## Valori predefiniti dei nodi {#node-defaults}

Le impostazioni con cui partono i nuovi nodi NexusTools: quelle che scrive **Save as default** nel pannello ⚙ di un nodo.

| Impostazione | Pulsante | Cosa fa |
| --- | --- | --- |
| **Export node defaults** | **Export…** | Li salva in un file JSON, `nexustools_node_defaults.json`, che un'altra installazione può importare. |
| **Import node defaults** | **Import…** | Carica un file di questo tipo. Prima viene verificato l'intero file: un file non valido non cambia nulla. Solo i nuovi nodi usano i valori predefiniti importati. |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | Dopo una conferma, cancella tutti i valori predefiniti salvati dei nodi: i nuovi nodi partono dalle impostazioni di fabbrica. |

Questi tre comandi non modificano mai i nodi esistenti né i workflow.

Il file contiene anche le impostazioni globali che un **Save as default** può scrivere: **Waveform Color**, **Default Output Mode**,
**Default Output Directory** e le due impostazioni di conservazione della cache del Regions Assembler. Export le salva, Import imposta quelle presenti nel file e nessun'altra, Reset Node Defaults le lascia
come sono. Un file più vecchio che non le contiene si importa come prima.

## Ripristino di fabbrica {#factory-reset}

**Reset ALL NexusTools Settings to Factory Defaults…** (pulsante **Factory Reset**) chiede una conferma, poi:

- riporta al valore predefinito **ogni** impostazione NexusTools di questa pagina: General, Appearance, Notifications (compreso il
  nome del suono personalizzato), Load Audio, Audio, Video Frame Extractor, Regions Assembler, Drag & Drop e Canvas;
- cancella tutti i valori predefiniti salvati dei nodi, come fa **Reset Node Defaults**.

Non modifica i tuoi workflow, le impostazioni dei nodi esistenti, i file dei suoni, i preset FX né le pagine che hai contrassegnato
con la stella (★) nella Guida. Un messaggio conferma il ripristino, oppure indica che cosa non è stato possibile ripristinare.
