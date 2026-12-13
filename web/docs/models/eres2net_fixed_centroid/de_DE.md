# ERes2Net Fixed Centroids (Modell D) {#eres2net-fixed-centroids-model-d}

**Bezeichnung:** `ERes2Net Fixed Centroids` · **Stabile ID:** `eres2net_fixed_centroid` · **Slot:** D

NexusTools lädt nie etwas herunter und installiert nichts. Modell D verwendet **dieselben zwei Dateien wie Modell B**: Wenn
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) installiert ist, sind auch die Dateien von
Modell D installiert. Der [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) erkennt
sie automatisch. Außerdem braucht es das Paket `onnxruntime` (siehe [Python-Runtime](#python-runtime)).

Modell D ist standardmäßig **ausgeschaltet**: Schalten Sie es im Loader ein, um es zu verwenden (der Loader schaltet dann die anderen Modelle aus). Es
**braucht eine fest vorgegebene Sprecherzahl** (`num_speakers` 1–4 am Speaker).

## Was das Modell leistet {#what-it-does}

Es findet die Sprache, bildet für jeden Sprecher eine Stimmreferenz aus den längeren Passagen, in denen nur eine Person spricht, und
ordnet dann jeden Sprachmoment der ähnlichsten Referenz zu. Das ist ein anderes Verfahren als bei Modell B, mit denselben Dateien. Setzen Sie es
ein, wenn Sie wissen, wie viele Personen sprechen.

- **num_speakers muss gesetzt sein (1–4).** Die automatische Sprecherzählung (`num_speakers` 0) wird nicht unterstützt: Der Node bricht
  mit einem Fehler ab, der genau das sagt. 2 und 3 Sprecher sind die validierten Fälle; 4 ist erlaubt, aber noch nicht validiert.
- Jeder Sprecher braucht mindestens eine Passage von etwa 1,25 s oder länger, in der nur er spricht. Enthält die Aufnahme
  weniger solcher Passagen als `num_speakers`, bricht der Node mit einem Fehler ab: Wählen Sie einen kleineren Wert für `num_speakers`.
- **Keine überlappende Sprache:** Jeder Sprachmoment geht an genau einen Sprecher, nie an zwei Spuren gleichzeitig.

## Erforderliche Dateien {#required-files}

Genau zwei Dateien, mit genau diesen relativen Pfaden (die Dateien von Modell B):

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Wo Sie sie ablegen und wo Sie sie herunterladen, steht unter
[Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base). Jeder Ordner, der für den
Modelltyp `diarization` registriert ist, funktioniert.

## Python-Runtime {#python-runtime}

Zwei Pakete, beide erforderlich:

- `sherpa-onnx` in Version **1.13.8** (steht in der `requirements.txt` von NexusTools);
- `onnxruntime` (beliebiger Build), dasselbe Paket, das auch Modell A verwendet. Es steht nicht in der `requirements.txt`: Installieren Sie den Build, der
  zu Ihrem Rechner passt.

```
python -m pip install sherpa-onnx==1.13.8
```

(mit dem Python, das ComfyUI ausführt). NexusTools installiert nie ein Paket für Sie.

## Im Loader angezeigter Status {#status-shown-in-the-loader}

| Status | Bedeutung |
| --- | --- |
| ✓ Ready | Beide Dateien wurden gefunden, und beide Python-Pakete sind verfügbar. |
| Missing model | Keine der beiden Dateien liegt in einem registrierten Ordner `diarization`. |
| Incomplete installation | Eine der beiden Dateien fehlt. |
| Runtime dependency missing | Beide Dateien sind vorhanden, aber `sherpa-onnx` oder `onnxruntime` ist nicht installiert (die Fehlermeldung nennt das Paket). |
