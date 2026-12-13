# ERes2Net Fixed Centroids (modello D) {#eres2net-fixed-centroids-model-d}

**Etichetta:** `ERes2Net Fixed Centroids` · **Id stabile:** `eres2net_fixed_centroid` · **Slot:** D

NexusTools non scarica né installa mai nulla. Il modello D usa **gli stessi due file del modello B**: se
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) è installato, anche i file del
modello D lo sono. Il [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) li rileva
automaticamente. Serve anche il pacchetto `onnxruntime` (vedi [Runtime Python](#python-runtime)).

Il modello D è **disattivato** per impostazione predefinita: per usarlo, attivalo nel loader (che disattiva gli altri modelli).
**Richiede un numero di parlanti esplicito** (`num_speakers` da 1 a 4 sullo Speaker).

## Cosa fa {#what-it-does}

Individua il parlato, costruisce un riferimento vocale per ogni parlante a partire dai passaggi più lunghi in cui parla una sola
persona, poi assegna ogni momento di parlato al riferimento più vicino. È un metodo diverso da quello del modello B, sugli stessi file.
Usalo quando sai quante persone parlano.

- **num_speakers deve essere impostato (1-4).** Il conteggio automatico dei parlanti (`num_speakers` 0) non è supportato: il nodo si
  ferma con un errore che lo dice. 2 e 3 parlanti sono i casi validati; 4 è consentito ma non ancora validato.
- Ogni parlante ha bisogno di almeno un passaggio di circa 1,25 s o più in cui parla solo lui. Se la registrazione contiene meno
  passaggi di questo tipo del valore di `num_speakers`, il nodo si ferma con un errore: usa un `num_speakers` più basso.
- **Niente parlato sovrapposto:** ogni momento di parlato va a un solo parlante, mai a due tracce insieme.

## File richiesti {#required-files}

Due file, con esattamente questi percorsi relativi (i file del modello B):

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Dove metterli e dove scaricarli: vedi
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base). Funziona qualsiasi cartella registrata per il
tipo di modello `diarization`.

## Runtime Python {#python-runtime}

Due pacchetti, entrambi necessari:

- `sherpa-onnx` versione **1.13.8** (elencato nel `requirements.txt` di NexusTools);
- `onnxruntime` (qualsiasi build), lo stesso pacchetto che usa il modello A. Non è in `requirements.txt`: installa la build adatta
  alla tua macchina.

```
python -m pip install sherpa-onnx==1.13.8
```

(usa il Python che esegue ComfyUI). NexusTools non installa mai un pacchetto per te.

## Stato mostrato nel loader {#status-shown-in-the-loader}

| Stato | Significato |
| --- | --- |
| ✓ Ready | Entrambi i file ci sono ed entrambi i pacchetti Python sono disponibili. |
| Missing model | Nessuno dei due file si trova in una cartella `diarization` registrata. |
| Incomplete installation | Manca uno dei due file. |
| Runtime dependency missing | Entrambi i file ci sono, ma `sherpa-onnx` o `onnxruntime` non è installato (l'errore indica quale). |
