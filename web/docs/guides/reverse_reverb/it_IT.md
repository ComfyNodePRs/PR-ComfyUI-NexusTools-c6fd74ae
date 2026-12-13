# Reverse Reverb {#reverse-reverb}

Reverse Reverb fa crescere un riverbero prima di ogni suono e lo interrompe dove il suono comincia, come un riverbero riprodotto al contrario: la classica voce da fantasma, da sogno o da flashback. Le parole non vengono invertite: è solo il riverbero a scorrere all'indietro.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Reverse Reverb**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). I preset di fabbrica **Reverse Reverb**, **Ghost** e **Hallucination** della scheda **Presets** lo contengono già (vedi [Usi cinematografici](#cinematic-uses) e il [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?** all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Un fantasma, uno spirito, una voce dall'aldilà: ogni parola sembra risucchiata dal nulla.
- Sogni, flashback, allucinazioni, una voce che si sente nella testa: una sensazione innaturale, come se il tempo scorresse all'indietro.
- Un crescendo drammatico verso una parola o un effetto sonoro (uno swoosh che porta a un colpo).
- Non per una normale stanza o sala: per quella c'è lo [Space](#doc/guides/space). Non per ripetizioni dopo il suono: per quelle c'è l'[Echo](#doc/guides/echo). Non aggiunge nulla dopo il suono: per avere una coda, metti uno Space dopo (come fa il preset **Ghost**).

## Impostazioni {#settings}

Nell'area FX del Mixer e del Voice Changer, **Simple** mostra le impostazioni essenziali (**Swell**, **Wet**, **Dry**, **Length**, **Width**, **Height**, **Decay**) e **Advanced** le mostra tutte. Un'impostazione nascosta mantiene il suo valore e resta applicata (vedi [Controlli degli FX](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, poi i profili che portano il nome dei preset del catalogo che lo usano, **Reverse Reverb**, **Ghost** e **Hallucination** (tabella qui sotto), seguiti dai preset che hai salvato. Quando sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco Profile o in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Swell** (da 0,1 a 3 s, a passi di 0,05 s; predefinito 1 s): quanto dura la crescita del riverbero prima di ogni suono. **Più lungo**: una salita lenta e inquietante, parole più impastate tra loro. **Più breve**: un rapido "whoosh" appena prima di ogni parola, parlato più facile da seguire. Da 0,5 a 1 s per il parlato. In tempo reale, la riproduzione è in ritardo di un tempo pari allo Swell (vedi [Limiti](#limitations)).
- **Wet** (da -60 a +12 dB, a passi di 0,5 dB; predefinito -6 dB): il livello della crescita. **Dry** (da -60 a +12 dB; predefinito 0 dB): il livello del suono originale; abbassalo per rendere la voce più spettrale (**Ghost**: -4 dB). **Low Cut** (Off, o da 1 a 1000 Hz; predefinito 80 Hz): toglie i bassi sotto questa frequenza solo dalla crescita (un filtro dolce, 12 dB/ottava).
- La stanza, come in [Space](#doc/guides/space): **Length**, **Width** (da 0,3 a 500 m; predefiniti 30 m e 20 m), **Height** (da 0,3 a 300 m; predefinito 12 m), **Walls (L)**, **Walls (W)**, **Floor**, **Ceiling** (da 0 a 99 %; predefinito 85 % ciascuno), **Decay** (da 0,05 a 12 s; predefinito 2 s), **HF Decay** (dal 10 al 150 %; predefinito 60 %), **LF Decay** (dal 50 al 200 %; predefinito 110 %), **Pre-delay** (da 0 a 200 ms; predefinito 0 ms), **Early Time** (da 10 a 2000 ms; predefinito 80 ms), **Early** (da -24 a +12 dB; predefinito 0 dB), **Late** (da -40 a +12 dB; predefinito 0 dB), **Stereo** (da 0 a 100 %; predefinito 70 %) e **Seed** (da 0 a 9999; predefinito 1). Ognuno ha il significato spiegato nella pagina Space; qui danno forma alla crescita, riprodotta al contrario (vedi sotto).

| Profile | Swell | Wet | Dry |
|---|---|---|---|
| Default | 1 s | -6 dB | 0 dB |
| Reverse Reverb | 1 s | -4 dB | 0 dB |
| Ghost | 0,9 s | -3 dB | -4 dB |
| Hallucination | 0,6 s | -10 dB | 0 dB |

Tutti e quattro usano la stessa stanza: 30 × 20 × 12 m, superfici 85 %, Decay 2 s, HF Decay 60 %, LF Decay 110 %, Low Cut 80 Hz.

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- L'effetto costruisce il riverbero della stanza (con lo stesso modello di [Space](#doc/guides/space)), ne tiene i primi **Swell** secondi e li riproduce al contrario davanti a ogni suono: l'inizio forte del riverbero cade appena prima del suono, la sua fine debole all'inizio della crescita. Così la crescita sale piano, poi sempre più in fretta fino al suono.
- **Decay** decide la forma della salita. Un **Decay** lungo rispetto allo **Swell**: la crescita parte già forte e sale in modo regolare. Un **Decay** breve: non si sente quasi nulla fino a un attimo prima del suono.
- La crescita non può durare più del riverbero stesso: circa Pre-delay + 1,3 × Decay (× LF Decay quando supera il 100 %) + 0,05 s. Con la stanza predefinita (Decay 2 s) sono circa 2,9 s. Uno **Swell** più lungo usa quindi semplicemente tutto il riverbero: non aggiunge nulla, né in tempo reale né in un'esecuzione.
- **Pre-delay**, riprodotto al contrario, diventa un breve silenzio tra la fine della crescita e il suono: un piccolo stacco che lascia partire pulita ogni parola.
- Le prime riflessioni sono la parte iniziale del riverbero, quindi, al contrario, arrivano proprio alla fine della crescita, subito prima del suono: con un **Early** più alto si sente una raffica più netta e crepitante appena prima di ogni parola.
- Ogni suono riceve la sua crescita, e le crescite si sommano: nel parlato veloce, quelle delle parole successive salgono già durante la parola in corso. Uno **Swell** più breve o un **Wet** più basso tengono separate le parole.

## Usi cinematografici {#cinematic-uses}

- **Reverse Reverb** (**Creative**): l'effetto da solo (Wet -4 dB), poi un [Gain](#doc/guides/gain).
- **Ghost** (**Creative**): Reverse Reverb (Swell 0,9 s, Wet -3 dB, Dry -4 dB), poi un chorus lento ([Modulation](#doc/guides/modulation)), un [Tone](#doc/guides/tone) e uno [Space](#doc/guides/space) da chiesa che aggiunge la coda dopo ogni parola.
- **Hallucination** (**Creative**): un vibrato, un leggero [Pitch Shift](#doc/guides/pitch_shift) (+30 cent), un [Echo](#doc/guides/echo) ping-pong, poi un Reverse Reverb breve (Swell 0,6 s, Wet -10 dB).
- Un crescendo verso una parola o un colpo: metti la battuta su una traccia o una regione del Mixer tutta sua, con Reverse Reverb, Swell da 1,5 a 3 s e un **Decay** lungo (da 3 a 6 s), così la salita è lunga e regolare.

## Limiti {#limitations}

- In tempo reale, l'effetto deve sentire un suono prima di poterlo far precedere dalla crescita: ciò che senti arriva in ritardo di un tempo pari alla crescita (lo **Swell**, oppure tutto il riverbero quando è più corto; fino a 3 s). La testina di riproduzione mostra ciò che senti, e il Mixer mantiene le tracce allineate. Un'esecuzione non ha questo ritardo.
- Un suono proprio all'inizio dell'audio non ha crescita davanti: la timeline resta com'è e prima di 0 non si aggiunge nulla. Non c'è **Extend**: non si aggiunge nulla neanche dopo la fine dell'audio.
- Una traccia mono riceve una crescita mono: **Stereo** richiede una traccia stereo.
- Il riverbero della stanza viene ricalcolato a ogni modifica della stanza o dello **Swell** (in tempo reale, 150 ms dopo che hai smesso di muovere un cursore). **Wet**, **Dry** e **Low Cut** cambiano subito.
