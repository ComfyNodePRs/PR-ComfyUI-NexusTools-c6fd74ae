# FX Loader - NexusTools {#fx-loader-nexustools}

Crea una catena di effetti audio, per esempio un compressore, un limiter o un de-plosive, per una traccia o per il master di un [Mixer](#doc/nodes/NexusTools_Mixer), oppure per una sezione di un [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

L'FX Loader contiene l'elenco degli effetti, il loro ordine e le loro impostazioni, ma nessun audio. Il canale a cui è collegato
riproduce la catena in tempo reale mentre ascolti e la applica quando esegui il workflow. Le impostazioni di ogni effetto si
modificano in quel canale (vedi [Dove si trovano le impostazioni](#where-the-settings-are)).

| Output | Cos'è |
| --- | --- |
| `fx` | La catena di effetti. Collegala a un input **FX**: su un Mixer, da `track_1_fx` a `track_10_fx` per una traccia, `master_fx` per il master; su un Voice Changer, l'input **FX** della sezione Master, New voice o Original voice. |

Il nodo non ha input. La sua catena viene salvata con il workflow. (Un workflow meno recente può avere ancora un collegamento
sull'input nascosto `chain`: viene mantenuto, un avviso lo segnala al caricamento del workflow, e conviene rimuoverlo.)

![Un FX Loader che controlla Track 1: la scheda FX con un ? su ogni effetto e una catena con il preset Walkie-Talkie espanso, poi Compressor](asset/help/nodes/nexustools_fx_loader_01_main.webp)

Dall'alto: tre schede (**FX**, **Presets**, **My Presets**), un campo di ricerca, l'elenco della libreria, poi l'intestazione **CHAIN** e
la catena vera e propria.

## Un Loader, un canale {#one-loader-one-strip}

Un FX Loader controlla **un solo** canale: una traccia o il master di un Mixer, oppure una sezione di un Voice Changer. La riga del
titolo indica quale, per esempio **→ Track 1**, **→ Master** o **→ New voice**.

Un secondo collegamento dal suo output `fx` viene rifiutato: duplica il Loader e collega una copia a ciascun canale. Un workflow meno
recente in cui un Loader alimenta più canali si apre ancora, ma la riga del titolo mostra **ONE DESTINATION ONLY** in rosso, e il
Mixer o il Voice Changer si rifiuta di eseguire finché ogni canale non ha il proprio Loader.

La catena del Loader è la catena di lavoro del canale. Quando un preset del Mixer o del Voice Changer imposta il canale (per esempio da
un [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)), gli effetti del preset sostituiscono quelli che il Loader conteneva; poi
li modifichi liberamente.

## La libreria {#the-library}

Le tre schede scelgono cosa mostra l'elenco (il nodo ricorda la scheda aperta):

- **FX**: gli effetti singoli, uno per uno.
- **Presets**: i preset di fabbrica del [Cinematic FX catalogue](#doc/guides/fx_catalogue), per famiglia.
- **My Presets**: i preset di catena che hai salvato (vedi [Save Chain e My Presets](#save-chain-and-my-presets)).

Il campo di **ricerca** filtra la scheda aperta; devono corrispondere tutte le parole che scrivi. In **FX** trova un effetto per nome,
per i nomi dei suoi controlli e delle loro opzioni, per il nome di un preset di fabbrica che lo usa e per alcune parole comuni: *reverb*
trova anche Space, *delay* trova anche Echo. In **Presets** cerca nei nomi dei preset e delle famiglie; in **My Presets**, nei nomi dei
tuoi preset.

**Fai clic su una riga per aggiungerla in fondo alla catena**: un effetto con le sue impostazioni predefinite, oppure un preset di
fabbrica con tutti i suoi moduli. Puoi aggiungere lo stesso effetto o preset tutte le volte che vuoi. In **My Presets**, un clic carica
quel preset di catena al posto dell'intera catena (se la catena non è vuota, ti viene chiesta una conferma).

Ogni riga inizia con il suo contrassegno colorato (vedi [Contrassegni colorati](#colored-marks)). All'estremità destra:

- in **FX**, un **?** apre la pagina della Guida di quell'effetto; non aggiunge mai nulla;
- **ON** quando l'elemento è nella catena e almeno una copia suona, **OFF** quando tutte le copie sono bypassate, più **×N** quando è
  nella catena N volte;
- in **My Presets**, **IN USE** sul preset di catena da cui proviene la catena.

Passa il mouse su un preset di fabbrica per leggerne il tooltip: a cosa serve e cosa senti, poi i suoi moduli nel loro ordine (per
esempio *Device → Radio Events → Gain*).

Gli effetti della scheda **FX**:

| Effetto | Guida |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## La catena {#the-chain}

L'intestazione **CHAIN** mostra il preset di catena da cui proviene la catena (il suo nome, con **· Modified** appena la catena non
corrisponde più a ciò che era stato salvato), il numero di effetti e il pulsante **Save Chain**.

Le righe seguono l'ordine di elaborazione: la prima riga agisce per prima, e ogni numero è la posizione dell'effetto. Un effetto
singolo occupa una riga:

- il suo contrassegno, il suo numero e il suo nome;
- **ON** / **OFF**: OFF bypassa l'effetto (le sue impostazioni restano);
- **↑** / **↓**: lo sposta in alto o in basso;
- **✕**: lo rimuove.

**Un preset di fabbrica è un unico gruppo richiudibile**: **▸** / **▾** mostra o nasconde i suoi moduli, poi vengono il contrassegno,
il numero, il nome e il numero di moduli, e **ON** / **OFF**, **↑** / **↓** e **✕** per l'intero preset. Con il gruppo aperto, ogni
modulo ha i propri **ON** / **OFF**, **↑** / **↓** (all'interno del preset) e **✕**. Appena cambi un modulo (un'impostazione, l'ordine,
ON / OFF, un modulo rimosso), il contrassegno del preset diventa rosso e il suo nome mostra **· Modified**.

**Trascina** una riga per riordinare la catena: rilasciala sulla metà superiore di un'altra riga per metterla prima, sulla metà
inferiore per metterla dopo. L'intestazione di un preset sposta l'intero preset; un modulo si sposta solo all'interno del proprio
preset.

Una catena vuota, o una catena con tutti gli effetti su OFF, lascia l'audio invariato.

## Save Chain e My Presets {#save-chain-and-my-presets}

**Save Chain** conserva l'intera catena -- effetti, preset, impostazioni, ordine e ON / OFF -- come un tuo preset di catena, elencato
in **My Presets** in ogni workflow. Il pulsante apre un menu:

- **Save as new chain preset…** chiede un nome. Un nome già usato viene rifiutato: scegline un altro.
- **Update "\<name\>"**, visibile quando la catena proviene da uno dei tuoi preset di catena, sostituisce quel preset con la catena così
  com'è ora.

Il salvataggio non sovrascrive mai un preset a tua insaputa: solo **Update** ne sostituisce uno, e solo quando lo scegli tu.

Un preset di catena non è un **Profile**: un Profile contiene le impostazioni di un solo effetto e si salva con **Save Profile**
nell'area FX del canale ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)); un preset di catena contiene l'intera catena.

## Contrassegni colorati {#colored-marks}

Gli stessi contrassegni compaiono nell'FX Loader (libreria e catena) e nell'area FX dei canali del Mixer e del Voice Changer:

| Contrassegno | Significato | Nell'area FX del canale |
| --- | --- | --- |
| ◆ blu | Un effetto singolo | La sua scheda ha il bordo sinistro blu. |
| ★ arancione | Un preset di fabbrica, così come è stato aggiunto | Le schede dei suoi moduli sono incorniciate in arancione. |
| ★ verde | Un tuo preset di catena, così come è stato salvato | Il suo nome, a destra della fila di schede. |
| ★ rosso | Un preset modificato dopo l'aggiunta o il salvataggio (**· Modified**) | La cornice, o il nome del preset di catena, diventa rossa. |

## Dove si trovano le impostazioni {#where-the-settings-are}

L'FX Loader costruisce la catena; **le impostazioni di ogni effetto si modificano nel canale a cui è collegato**. Apri l'area **FX** di
quella traccia o del Master del Mixer ([EQ e FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)) o di quella sezione del Voice Changer.
L'area mostra una scheda per effetto, le impostazioni dell'effetto selezionato con i comandi **Profile**, **Save Profile** e
**Load Profile** ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)), e un **?** che apre la pagina della Guida di quell'effetto.
Ciò che modifichi lì viene memorizzato in questo FX Loader, e lo senti subito.

Nel Mixer, la catena di una traccia agisce dopo l'EQ della traccia e prima del suo Pan; la catena del master agisce dopo il Master EQ e
prima del Master Level. In una sezione del Voice Changer, la catena agisce dopo l'EQ della sezione.
