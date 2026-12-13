# Gate / Expander {#gate-expander}

Il Gate / Expander abbassa le parti deboli: rumore di fondo, respiri, il suono dell'ambiente tra una frase e l'altra. Quando il suono
scende sotto la soglia (**Threshold**) viene spinto ancora più giù; quando torna sopra, passa invariato. Con una **Ratio** bassa è un
expander delicato, che si limita ad abbassare le pause; con **Ratio** e **Range** alti diventa un gate, che le rende silenziose.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel
campo di ricerca) e fai clic su **Gate / Expander**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Nessun preset di fabbrica
del [catalogo](#doc/guides/fx_catalogue) lo usa. Le impostazioni si trovano nell'area **FX** del canale a cui è collegato l'FX Loader, nel
[Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con i
controlli sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?**
all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Una voce registrata con fruscio, ronzio o rumore d'ambiente: le pause tra le frasi diventano più silenziose o mute.
- Respiri e piccoli rumori tra le battute che vuoi abbassare senza eliminarli del tutto (un expander con un **Range** ridotto).
- Prima di un [Compressor](#doc/guides/compressor), che altrimenti alzerebbe il rumore di fondo nelle pause.
- Non serve per il rumore sotto la voce: agisce solo quando il suono è sotto la soglia, quindi il rumore durante le parole resta. Non
  serve nemmeno per i pop del microfono: per quelli c'è il [De-Plosive](#doc/guides/de_plosive).

## Impostazioni {#settings}

![La scheda Gate / Expander nell'area FX di un canale del Mixer, profilo Voice Gate](asset/help/nodes/nexustools_fx_gate-expander_01_main.webp)

- **Profile**: i profili di fabbrica **Expander**, **Voice Gate** (il predefinito) e **Hard Gate**, seguiti dai preset che hai salvato.
  Quando sposti un controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva i valori attuali nell'elenco
  **Profile** o in un file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Thresh.** (Threshold, la soglia; da -80 a 0 dB, a passi di 0,5 dB; predefinito -40 dB): sotto questo livello il suono viene
  abbassato. Impostala appena sopra il rumore delle pause e sotto le parole più deboli. **Più alta**: viene tagliato di più, comprese le
  finali deboli delle parole. **Più bassa**: viene toccato solo il rumore più debole.
- **Ratio** (il rapporto di espansione; da 1:1 a 20:1, a passi di 0,1 fino a 5:1, poi di 0,5; predefinito 6:1): con quanta forza viene
  spinto giù il suono sotto la soglia. A 2:1, un suono che sta 1 dB sotto la soglia ne esce 2 dB sotto; a 20:1 viene praticamente
  tagliato. **Più alta**: un gate netto. **Più bassa**: un expander delicato e naturale. A 1:1 non cambia nulla.
- **Range** (da 0 a 80 dB, a passi di 0,5 dB; predefinito 40 dB): l'abbassamento massimo. **Più piccolo**: resta un po' di fondo, più
  naturale. **Più grande**: le pause diventano silenziose. A 0 dB non cambia nulla.
- **Attack** (l'attacco; da 0,1 a 100 ms; predefinito 5 ms): la rapidità con cui si apre quando il suono torna sopra la soglia.
  **Più breve**: l'inizio di ogni parola viene conservato, ma un gate netto può fare clic. **Più lungo**: più morbido, ma il primo
  istante di ogni parola entra in dissolvenza.
- **Hold** (da 0 a 500 ms, a passi di 1 ms fino a 100, poi di 5; predefinito 50 ms): per quanto tempo resta aperto dopo che il suono è
  sceso sotto la soglia. **Più lungo**: scavalca le brevi pause e conserva le finali delle parole. **Più breve**: si chiude prima e, su una
  voce che oscilla attorno alla soglia, può aprirsi e chiudersi a scatti (il cosiddetto chattering).
- **Release** (il rilascio; da 10 a 2000 ms; predefinito 150 ms): finito l'**Hold**, la rapidità con cui si chiude. **Più breve**: più
  asciutto, ma le code delle parole e del riverbero dell'ambiente vengono troncate. **Più lungo**: una chiusura naturale nella pausa.

| Profilo | Threshold | Ratio | Range | Attack | Hold | Release |
|---|---|---|---|---|---|---|
| Expander | -45 dB | 2:1 | 18 dB | 8 ms | 40 ms | 200 ms |
| Voice Gate | -40 dB | 6:1 | 40 dB | 5 ms | 50 ms | 150 ms |
| Hard Gate | -35 dB | 20:1 | 80 dB | 2 ms | 40 ms | 100 ms |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- **Threshold** decide **quando** interviene; **Ratio** e **Range** decidono **quanto**: più il suono scende sotto la soglia e più è
  alta la **Ratio**, più viene abbassato, ma mai oltre il **Range**.
- Nel tempo: si apre con l'**Attack** appena il suono risale; quando il suono riscende, aspetta la durata dell'**Hold**, poi si chiude
  con il **Release**. Ogni nuova risalita fa ripartire l'**Hold**.
- In una catena, mettilo prima degli effetti che alzano i suoni deboli (un [Compressor](#doc/guides/compressor), un
  [Saturation / Distortion](#doc/guides/saturation)) e prima di un riverbero o di un'eco, così le loro code non vengono troncate.

## Usi cinematografici {#cinematic-uses}

- Ripulire un dialogo registrato in una stanza rumorosa: **Voice Gate**, poi abbassa la **Threshold** finché anche le parole più deboli
  riescono ad aprirlo.
- Silenzio netto "da studio" tra le battute (un conduttore radiofonico, l'annunciatore di un videogioco): **Hard Gate**, con un **Hold** più
  lungo se le finali delle parole vengono tagliate.
- Mantenere viva la stanza, ma più bassa: **Expander** (2:1, **Range** di 18 dB): il fondo viene abbassato, non eliminato.

## Limiti {#limitations}

- I due canali audio di una traccia stereo si aprono e si chiudono insieme, seguendo il più forte.
- Reagisce al suono nel momento in cui arriva, senza guardare avanti: non aggiunge ritardo, ma una parola che parte da una pausa
  profonda entra in dissolvenza per tutta la durata dell'**Attack**.
- Conosce solo il livello, non la natura del suono: un rumore forte sopra la soglia lo apre, e una parola debole sotto la soglia viene
  abbassata. Se le finali deboli delle parole vengono tagliate, abbassa la **Threshold** oppure allunga **Hold** e **Release**.
