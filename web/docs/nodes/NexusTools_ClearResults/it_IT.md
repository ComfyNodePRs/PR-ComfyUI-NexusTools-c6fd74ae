# Clear Results - NexusTools {#clear-results-nexustools}

Cancella tutti i risultati mostrati dai nodi NexusTools del workflow sullo schermo, così il prossimo Run li calcola di nuovo: una nuova
diarizzazione, una nuova conversione della voce, un nuovo mix. Usalo quando un risultato che vedi viene da un Run precedente e vuoi
ripartire da zero senza cambiare alcuna impostazione.

Il nodo non ha ingressi né uscite e non viene mai eseguito con il workflow. Mettilo in un punto qualsiasi del workflow e fai clic su
**CLEAR ALL RESULTS**. Nulla viene messo in coda: avvia tu il workflow quando sei pronto.

## Cosa viene cancellato {#what-is-cleared}

Per ogni nodo NexusTools del workflow, subgraph compresi:

- **Speaker Diarization**: le sue regioni sullo schermo, i suoi checkpoint di Continue e Regenerate. Regenerate e Continue attendono il prossimo Run.
- **Voice Changer**: la sua conversione, un Generate non ancora consegnato, il suo risultato in attesa.
- **Mixer**: il suo mix e ciò che le sue tracce mostrano di un Run.
- **Preview Audio**, **Save Audio**, **Save Video**: l'ultimo risultato del lettore. Save Video dimentica anche quale file ha salvato.
- **Video Compare**: la coppia A / B e la sua sessione in pausa in memoria.
- Tutti gli stati di Pause, Continue e **Last Run** in attesa, e i risultati conservati in questo browser per un ricaricamento della pagina.

## Cosa viene conservato {#what-is-kept}

Collegamenti, valori dei widget, sorgenti e relative anteprime, regioni, modifiche Manual dello Speaker, EQ, FX, inviluppi, preset,
livelli, pan, velocità, intonazione, mute, solo, Pause | Pass, Auto | Manual, colori e impostazioni dei nodi, modelli caricati, la
cache di Regions Assembler e tutti i file salvati nella cartella output. Gli altri workflow mantengono i loro risultati.

## Quando rifiuta {#when-it-refuses}

- **Un workflow è in esecuzione o in coda**: attendi che la coda sia vuota, poi cancella.
- **Lo stesso workflow è aperto in un'altra scheda**: le due schede condividono i suoi risultati. Chiudine una, poi cancella.

La riga sotto il pulsante indica cosa è successo. Se il server non riesce a cancellare i risultati, sullo schermo non cambia nulla:
riprova. Un file di checkpoint che non può essere eliminato subito viene eliminato al prossimo Run di quello Speaker.
