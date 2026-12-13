# Stereo Width {#stereo-width}

Stereo Width rende un suono stereo più stretto o più ampio. Divide il suono in ciò che i due lati hanno in comune (il centro, o mid) e
ciò che li distingue (i lati, o side), e alza o abbassa solo i lati: dal mono (lo stesso suono in entrambi gli altoparlanti), passando
per l'immagine originale, fino a un suono più ampio e arioso.

In un [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader), apri la scheda **FX** della libreria (o scrivi il nome dell'effetto nel
campo di ricerca) e fai clic su **Stereo Width**: l'effetto si aggiunge in fondo alla catena (**CHAIN**). Nessun preset di fabbrica del
[catalogo](#doc/guides/fx_catalogue) lo usa. L'impostazione si trova nell'area **FX** del canale a cui è collegato l'FX Loader, nel
[Mixer](#doc/nodes/NexusTools_Mixer) o nel [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): l'effetto ha una scheda tutta sua, con il
controllo sotto. Ogni modifica si sente subito, in tempo reale. Il **?** alla fine della sua riga nella scheda **FX** e il **?**
all'estremità destra della fila di schede dell'area FX aprono questa pagina.

## Quando usarlo {#when-to-use-it}

- Allargare un ambiente, una musica o un riverbero stereo, perché avvolga una voce al centro.
- Restringere un suono stereo troppo largo o troppo confuso, oppure ridurlo a mono (un telefono, una radio, un suono che arriva da un
  punto preciso).
- Controllare come suona un mix in mono (0 %).
- Non serve per spostare un suono a sinistra o a destra: per quello c'è il controllo **Pan** del canale nel
  [Mixer](#doc/nodes/NexusTools_Mixer). Non serve nemmeno per rendere stereo una voce mono: una traccia mono non viene modificata.

## Impostazioni {#settings}

![La scheda Stereo Width nell'area FX di un canale del Mixer, profilo Natural](<asset/help/nodes/nexustools_fx_stereo width_01_main.webp>)

- **Profile**: i profili di fabbrica **Mono**, **Natural** (il predefinito) e **Wide**, seguiti dai preset che hai salvato. Quando sposti
  il controllo compare "\<name\> · Modified" (oppure **Custom**). **Save Profile** salva il valore attuale nell'elenco **Profile** o in un
  file; **Load Profile** carica un file di questo tipo ([preset FX](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Width** (da 0 a 200 %, a passi dell'1 %; predefinito 100 %): **0 %** è mono, **100 %** lascia il suono invariato, oltre il 100 % i
  lati sono più forti (a 200 % raddoppiano). **Più alta**: più ampio e arioso, ma meno solido al centro. **Più bassa**: più stretto e più
  concentrato. Tra il 120 e il 150 % un ambiente si allarga senza suonare vuoto.

| Profilo | Width |
|---|---|
| Mono | 0 % |
| Natural | 100 % |
| Wide | 140 % |

## Come interagiscono le impostazioni {#how-the-settings-work-together}

- Ciò che è identico sui due lati, come una voce al centro, non cambia con nessun valore di **Width**.
- Se nella catena viene dopo un riverbero o un'eco stereo, allarga o restringe anche le loro code.

## Usi cinematografici {#cinematic-uses}

- Un ambiente di città, di foresta o di folla più ampio dietro un dialogo: **Wide** (140 %) sulla traccia dell'ambiente, lasciando la
  voce com'è.
- Una scena di ricordo o di sogno che si apre: una **Width** alta sulla musica o sul riverbero, con la voce al centro.
- Un suono che esce da un solo altoparlante (una radio nella stanza, un telefono): **Mono** prima dell'effetto Device.

## Limiti {#limitations}

- Con più di due canali audio, vengono elaborati solo i primi due (sinistro e destro); gli altri passano invariati.
- Allargare può rendere i picchi più forti, anche oltre 0 dBFS (il livello massimo che l'audio digitale può contenere), e il livello non
  viene mai corretto automaticamente: aggiungi un [Limiter](#doc/guides/limiter) dopo l'effetto quando il risultato si avvicina a quel
  livello.
- Un'impostazione molto ampia può suonare vuota, e il mix cambia di più quando viene ascoltato in mono (per esempio dall'altoparlante di
  un telefono): l'ampiezza aggiunta sparisce.
- Non aggiunge ritardo; l'esecuzione restituisce ciò che hai sentito in tempo reale.
