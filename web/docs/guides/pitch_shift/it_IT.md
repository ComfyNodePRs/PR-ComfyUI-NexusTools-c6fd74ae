# Pitch Shift {#pitch-shift}

Pitch Shift rende una voce o un suono più acuto o più grave senza cambiarne la durata, da solo o miscelato con l'originale: demoni e mostri (verso il basso), alieni e piccole creature (verso l'alto), una voce raddoppiata (qualche cent), una voce camuffata.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel campo di ricerca) e fai clic su **Pitch Shift**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Diversi preset di fabbrica della scheda **Presets** lo contengono già (vedi [Usi cinematografici](#cinematic-uses) e il [catalogo](#doc/guides/fx_catalogue)). Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel [Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?** all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Una voce più profonda, più grossa, più minacciosa (un demone, un mostro, un gigante): da qualche semitono fino a un'ottava sotto.
- Una voce più acuta e più piccola (un alieno, una creatura, un cartone animato): qualche semitono sopra.
- Due voci insieme: l'originale miscelato con una copia trasposta (un'ottava sotto per un demone; qualche cent per una voce raddoppiata, un po' irreale).
- In una catena, prima o dopo altri effetti (per esempio prima di un modulatore ad anello): una cosa che il controllo **Pitch** del canale non può fare.
- Non per cambiare la velocità: per rendere il parlato più lento o più veloce (la durata cambia, l'altezza resta), usa il controllo **Speed** del canale ([Speed and Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)). Non per una voce che trema: per quella c'è il **Vibrato** del [Modulation](#doc/guides/modulation). Non per trasformare una voce in quella di un'altra persona: per quello c'è il [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Impostazioni {#settings}

- **Profile**: **Default**, poi i profili che portano il nome dei preset del catalogo che lo usano (tabella qui sotto), seguiti dai preset che hai salvato. Quando sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco Profile o in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Semitones** (da -12 a +12 st, a passi di 1; predefinito -3 st): la trasposizione in semitoni (st), i gradini di una scala musicale; ±12 è un'ottava. **Verso il basso**: più profondo, più grosso, più scuro. **Verso l'alto**: più acuto, più piccolo, più esile. La durata non cambia.
- **Cents** (da -100 a +100 ct, a passi di 1; predefinito 0 ct): una trasposizione fine, in centesimi di semitono, che si somma a **Semitones**. Da 10 a 30 cent con una miscela: una voce raddoppiata, leggermente stonata.
- **Mix** (da 0 a 100 %; predefinito 100 %; attivo quando **Semitones** o **Cents** non è a 0): quanta voce trasposta si sente, miscelata con l'originale. **100 %**: solo la voce trasposta. **Intorno al 50 %**: due voci insieme, l'originale e quella trasposta. **0 %**: solo l'originale.

| Profile | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- La trasposizione totale è **Semitones** + **Cents** / 100. Quando il totale è 0 (per esempio -1 st e +100 ct), l'effetto lascia passare il suono senza toccarlo e **Mix** non ha effetto.
- Le formanti (le risonanze della gola e della bocca che danno carattere a una voce) si spostano insieme all'altezza: verso il basso la voce sembra anche più grossa, come quella di una persona più grande; verso l'alto più piccola, come un bambino o un cartone animato. Non è la stessa persona che parla più in alto o più in basso, e questo non si può correggere.
- Due Pitch Shift in fila: il secondo traspone tutto quello che esce dal primo, originale compreso. Il preset **Demon** (-12 st al 45 %, poi -5 st al 50 %) sovrappone all'originale voci più gravi di 5, 12 e 17 semitoni.
- Con una miscela (**Mix** sotto il 100 %), la voce trasposta e l'originale restano sincronizzati tra loro, in tempo reale e in un'esecuzione.

## Usi cinematografici {#cinematic-uses}

- **Demon** (**Creative**): due Pitch Shift (-12 st al 45 %, poi -5 st al 50 %), un [Saturation](#doc/guides/saturation), un [Tone](#doc/guides/tone) e un grande [Space](#doc/guides/space). **Demon in Cathedral** (**Combination**) lo mette in una cattedrale.
- **Monster** (-7 st, 85 %) prima di un modulatore ad anello grave ([Modulation](#doc/guides/modulation)); **Cyborg** (-3 st, 50 %) prima di un modulatore ad anello, un [Device](#doc/guides/device) e un [Echo](#doc/guides/echo) breve.
- **Alien** (+5 st, 50 %) prima di un modulatore ad anello e di un vibrato rapido.
- **Double Voice** (+18 ct, 50 %) prima di un chorus a una voce; **Hallucination** (+30 ct, 40 %) in una catena onirica.
- **Slow Motion** (-5 st, 100 %): una voce più grave, come in un'inquadratura al rallentatore, poi un [Tone](#doc/guides/tone) e un grande [Space](#doc/guides/space); la durata non cambia.
- **Anonymous** (-4 st, 100 %) seguito da un [Device](#doc/guides/device) e un [Tone](#doc/guides/tone): un camuffamento creativo della voce, non un'anonimizzazione garantita (una voce può comunque essere riconosciuta).

## Limiti {#limitations}

- L'altezza cambia tagliando il suono in brevi pezzi sovrapposti e riproducendoli più veloci o più lenti (lo stesso metodo del Voice Changer). Le trasposizioni ampie, soprattutto verso l'alto, possono suonare granulose, "sfasate" o un po' raddoppiate sulle consonanti e sugli attacchi; musica, rumore e più voci insieme ne risentono più di una voce sola.
- In tempo reale usa il motore di pitch in tempo reale del Voice Changer, che ritarda il suono di circa 30-60 ms (di più per le trasposizioni verso il basso); il Mixer mantiene le tracce allineate. Un'esecuzione dà un risultato vicino a quello che hai sentito in tempo reale, ma non identico campione per campione.
- Non c'è **Extend** e non c'è coda: la durata non cambia mai.
