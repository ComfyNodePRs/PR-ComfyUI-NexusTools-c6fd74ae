# Panoramica di NexusTools {#nexustools-overview}

NexusTools è un insieme di nodi ComfyUI per l'audio e il video: caricare, riprodurre, mixare e salvare suoni e immagini, cambiare una
voce, rigenerare parti di un video e dividere una registrazione in una traccia per parlante. Questa finestra della Guida documenta i
nodi, i modelli di cui hanno bisogno e gli effetti audio.

I termini tecnici sono spiegati nel [Glossario](#doc/guides/glossary).

## Aprire la Guida {#opening-help}

- Seleziona un nodo NexusTools e fai clic su **?** nella barra degli strumenti di selezione di ComfyUI (la piccola barra sopra il nodo
  selezionato): la Guida si apre accanto al nodo, sulla sua pagina. La barra mostra **?** solo quando è selezionato quel nodo e
  nessun altro, e non lo mostra affatto quando l'impostazione *Show selection toolbox* di ComfyUI è disattivata.
- Premi **Alt + Shift + H**, oppure esegui il comando **NexusTools Help** dalla palette dei comandi di ComfyUI. Puoi cambiare la
  scorciatoia nelle impostazioni Keybinding di ComfyUI (il comando si chiama *NexusTools Help*).
- Su un Diarization Models Loader, **Installation instructions** apre la pagina del modello in questione.
- Aprire o chiudere la Guida non modifica mai il workflow e non avvia mai un Run.

## Nodi {#nodes}

### Audio {#audio}

| Nodo | Cosa fa |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | Carica un file audio, o l'AUDIO di un altro nodo, con forma d'onda, regioni e FULL / TRIM / MERGE. |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | Riproduce l'audio che riceve e lo passa avanti, senza salvare alcun file, con Pause / Continue. |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | Salva una clip in WAV, FLAC, MP3 o Opus con un nome file numerato, con Pause / Save. |
| [Mixer](#doc/nodes/NexusTools_Mixer) | Mixa fino a dieci tracce in un unico risultato stereo: regioni, Level, Pan, Mute / Solo, EQ, effetti, preset, meter e Pause / Continue. |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | Carica un preset del Mixer o del Voice Changer da un testo JSON, oppure mostra in tempo reale le impostazioni correnti di uno dei due e le salva in un file. |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | Costruisce la catena di effetti di una traccia o del master del Mixer, oppure di una sezione del Voice Changer. |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | Mostra su un VU meter analogico il livello di una traccia o del master durante la riproduzione. |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | Fa parlare Original voice con il timbro di New voice (CosyVoice3): sezioni, Auto / Manual, Generate / Update output, LEVEL MATCH, Stereo Position. |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | Carica il modello di conversione vocale (Fun-CosyVoice3-0.5B-2512) per il Voice Changer. |

### Video {#video}

| Nodo | Cosa fa |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | Carica un file video come VIDEO più il suo AUDIO, con un player e le regioni; i fotogrammi vengono decodificati solo quando servono. |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | Salva fotogrammi o un VIDEO, con il suo audio, in MP4 o MKV, con un player e Pause / Save. |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | Prepara una generazione MiniMax H3 per ogni regione di Load Video: prompt, Replace / Extend, seed, Continue. |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | Prepara ciò che serve a MiniMax H3 per generare ogni regione, a partire dal region_context del Regions Generator (ref2va o fl2va). |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | Rimette le clip H3 delle regioni nella selezione di Load Video e restituisce il video e la colonna sonora ricostruiti; conserva ogni clip per i Run successivi. |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | Esporta come file PNG i fotogrammi scelti della sorgente originale di un video, con il suo pulsante Extract: il primo, l'ultimo, tutti, un intervallo, quello sotto la testina di riproduzione, uno per regione. |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | Confronta due video in un lettore sincronizzato -- tendina, affiancati, impilati, sovrapposti, differenza, A/B -- con il loro audio, due forme d'onda e uno sfasamento temporale, poi invia invariato quello che scegli. |

### Strumenti {#tools}

| Nodo | Cosa fa |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | Un tempo di inizio in secondi, per lo `start_seconds` di Load Audio o di Load Video. |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | Una durata in secondi, per il `duration_seconds` di Load Audio o di Load Video. |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | Indica se i gruppi che hai scelto sono attivi (un BOOLEAN). |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | Restituisce uno dei due input a seconda che i gruppi che hai scelto siano attivi o no. |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | Cancella tutti i risultati NexusTools del workflow sullo schermo, così il prossimo Run li calcola di nuovo. |

### Diarizzazione {#diarization}

| Nodo | Cosa fa |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | Carica il modello che separa le voci dal resto del suono, per Speaker Diarization. |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | Mostra quali dei quattro modelli di diarizzazione supportati sono installati, ti fa attivarne uno e lo passa a Speaker Diarization. |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | Separa le voci e ricava fino a quattro tracce, una per parlante, con un editor della forma d'onda, Manual Selection e Pause / Regenerate / Continue. |

## Modelli di diarizzazione {#diarization-models}

NexusTools non scarica né installa mai un modello. Sono supportati quattro modelli di diarizzazione (diarizzazione: stabilire chi parla
e quando); il [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) ne attiva uno. Ognuno ha una pagina che spiega
che cosa fa e indica i nomi esatti dei file, le cartelle, le fonti di download e i pacchetti Python:

- Modello A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modello B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modello C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modello D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (i file di B; devi indicare il numero di parlanti)

Speaker Diarization ha bisogno anche di un modello di separazione: vedi [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel).
Tutti i modelli, con il link di download e la cartella di ciascuno, sono elencati in un'unica pagina:
[Download e installazione dei modelli](#doc/models/downloads).

## Effetti audio {#audio-effects}

L'[FX Loader](#doc/nodes/NexusTools_FxLoader) aggiunge effetti a una traccia o al master del Mixer, oppure a una sezione del Voice
Changer. Li regoli nell'area **FX** di quel canale e senti il risultato in tempo reale.

- Effetti di mix: [De-Plosive](#doc/guides/de_plosive), [Compressor](#doc/guides/compressor), [Limiter](#doc/guides/limiter),
  [Gate / Expander](#doc/guides/gate_expander), [Stereo Width](#doc/guides/stereo_width),
  [Saturation / Distortion](#doc/guides/saturation) e [Gain](#doc/guides/gain).
- Effetti di sound design: [Tone](#doc/guides/tone), [Device](#doc/guides/device), [Noise](#doc/guides/noise),
  [Signal](#doc/guides/signal), [Radio Events](#doc/guides/radio_events), [Space](#doc/guides/space),
  [Reverse Reverb](#doc/guides/reverse_reverb), [Echo](#doc/guides/echo), [Modulation](#doc/guides/modulation),
  [Pitch Shift](#doc/guides/pitch_shift) e [Perspective](#doc/guides/perspective).
- Combinazioni già pronte di questi effetti: il [catalogo Cinematic FX](#doc/guides/fx_catalogue) dei preset di fabbrica.

## Lingua {#language}

Scegli la lingua in cui si apre la Guida con *Settings > NexusTools > General > Default Help Language*. La Guida è disponibile in
inglese (`en_US`), francese (`fr_FR`), spagnolo (`es_ES`), tedesco (`de_DE`), italiano (`it_IT`), cinese (`zh_CN`), giapponese (`ja_JP`)
e coreano (`ko_KR`); una pagina non ancora tradotta viene mostrata in inglese. I nomi di nodi, input, output e widget, gli id del
backend, i nomi dei file e i percorsi non vengono mai tradotti.

## Impostazioni {#settings}

NexusTools ha due tipi di impostazioni.

Le **impostazioni globali**, in *Settings > NexusTools*, appartengono al tuo profilo utente di ComfyUI: non vengono mai salvate in un
workflow, e cambiarne una non modifica mai un workflow. Sono descritte una per una nella pagina [NexusTools Settings](#doc/guides/settings).

| Gruppo | Impostazioni |
| --- | --- |
| **General** | Default Help Language. |
| **Appearance** | NexusTools Default Color, Node Header Color, Node Body Color, Pause Color, Pass Color e Reset Colors to Factory Defaults. Un colore assegnato direttamente a un nodo viene mantenuto. |
| **Load Audio** | Waveform Color (in comune con Preview Audio e Save Audio) con il suo reset, e il Default Output Mode (Standard o Advanced) dei nuovi nodi Load Audio. |
| **Audio** | Mixer Sample Rate: 44.1, 48 (predefinito) o 96 kHz, la frequenza a cui lavora ogni Mixer. |
| **Video Frame Extractor** | Default Output Directory: dove esporta un nodo con Destination vuoto. |
| **Regions Assembler** | Default Cache Retention (per quanto tempo un nuovo Regions Assembler conserva una clip H3 generata dopo il suo ultimo utilizzo: 48 ore per impostazione predefinita) e le relative ore Custom. |
| **Drag & Drop** | Il nodo che viene creato quando rilasci un'immagine, un video o un file audio su un punto vuoto del canvas. |
| **Canvas** | Pin / Unpin: mostra (Enabled, predefinito) o nasconde (Disabled) il pulsante [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) della barra degli strumenti di selezione. |
| **Notifications** | Come ti avvisa un nodo in attesa nel suo Pause: Beep (con il suo suono) o Beep Visual (con il suo effetto e il suo colore), oppure nessuno dei due. I nodi impostati su **Global** seguono questa scelta. |
| **Node Defaults** | Export, Import e Reset dei valori predefiniti con cui partono i nuovi nodi (quelli scritti da **Save as default**). |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults: tutte le impostazioni globali e tutti i valori predefiniti salvati dei nodi. I workflow e i nodi esistenti non cambiano. |

Le **impostazioni del nodo** appartengono a un singolo nodo e vengono salvate con lui nel workflow. Seleziona il nodo e fai clic su ⚙
nella barra degli strumenti di selezione di ComfyUI. Nel suo pannello, **Save** le applica a quel nodo, e **Save as default** ne fa anche
il punto di partenza di ogni nuovo nodo dello stesso tipo; i nodi esistenti mantengono le proprie. Ogni pagina di nodo descrive il suo
pannello. Per esempio, il pannello di Speaker Diarization contiene la sua impostazione **Regenerate Scope** (*Automatic (Group / Workflow)*,
*Full Workflow* o *Current Group*, vedi [Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope)) e il suo limite
per Continue (vedi [Continue checkpoint limit](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit)).
