# Load Separation Model - NexusTools {#load-separation-model-nexustools}

Lädt für [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) das Modell, das Stimmen von Musik und anderen Geräuschen trennt.

Verbinden Sie den Ausgang `separation_model` mit dem Eingang `separation_model` des Speaker. Der Speaker setzt es immer als Erstes ein, auch bei Manual Selection: Es trennt sein Audio in `vocals` (nur die Stimmen) und `non_vocals` (alles andere). Die Sprecherspuren werden anschließend aus `vocals` geschnitten; je sauberer die Trennung, desto sauberer also die Sprecherspuren.

| Eingang / Ausgang | Bedeutung |
| --- | --- |
| `model_name` | Die Checkpoint-Datei, ausgewählt aus dem Modellordner `audio_separation`. |
| `separation_model` | Das geladene Modell, nur für Speaker Diarization. |

![Load Separation Model mit ausgewähltem MelBandRoformer_fp16.safetensors und seinem Ausgang separation_model](asset/help/nodes/nexustools_load_separation_model_01_main.webp)

## Erwartetes Modell {#expected-model}

Ein **Mel-Band RoFormer**-Checkpoint für Vocals mit der Architektur des veröffentlichten Modells *MelBandRoFormer fp16*: ein Stem (Vocals),
Stereo, 44,1 kHz. Verwenden Sie die `.safetensors`-Datei aus [Quelle / Download](#source-download). Jeder andere Checkpoint, selbst ein anderer
RoFormer, wird beim Laden abgelehnt; die Meldung nennt die Anzahl der Gewichte, die nicht passen.

NexusTools lädt das Modell selbst; der Custom Node ComfyUI-MelBandRoFormer wird weder benötigt noch verwendet.

## Python-Pakete {#python-packages}

Mel-Band RoFormer braucht zwei Python-Pakete, die ComfyUI nicht mitbringt: `librosa` und `rotary-embedding-torch`. Sie stehen
in der `requirements.txt` von NexusTools; wer die Abhängigkeiten von NexusTools installiert, hat sie also. NexusTools installiert sie nie ungefragt.
Von Hand installieren Sie sie so:

```
python -m pip install librosa rotary-embedding-torch
```

(mit dem Python, das ComfyUI ausführt). Nur dieses Modell braucht sie, die anderen NexusTools-Nodes und die Diarisierungsmodelle nicht.
Fehlt eines, lädt NexusTools trotzdem; nur dieser Node schlägt bei der Ausführung fehl, mit einer Fehlermeldung, die das fehlende Paket nennt.

## Ablageort {#where-to-put-it}

NexusTools lädt nie ein Modell herunter. Laden Sie den Checkpoint selbst herunter und legen Sie ihn hier ab:

```
ComfyUI/
└── models/
    └── audio_separation/
        └── <your checkpoint>.safetensors
```

oder in einem beliebigen Ordner, der in `extra_model_paths.yaml` als `audio_separation` registriert ist. Jede Datei in diesen Ordnern erscheint in `model_name`.
Drücken Sie nach dem Hinzufügen einer Datei **R** (oder laden Sie die Seite neu), damit ComfyUI den Ordner neu einliest.

## Quelle / Download {#source-download}

- **Modellseite** (das Originalmodell, MIT-Lizenz): <https://huggingface.co/KimberleyJSN/melbandroformer>
- **Download:** <https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors>
  (`MelBandRoformer_fp16.safetensors`, 456.479.072 Bytes; keine Anmeldung nötig)

Der Download ist eine `.safetensors`-Fassung des Originalmodells, veröffentlicht von Kijai; mit genau dieser Datei wurde NexusTools
getestet. Das Original-Repository enthält stattdessen eine Datei `MelBandRoformer.ckpt`. Siehe auch
[Modell-Downloads und Installation](#doc/models/downloads).

## Fehler {#errors}

- **no model selected**: Der Ordner ist leer, oder es ist keine Datei ausgewählt. Legen Sie einen Checkpoint in den Ordner und wählen Sie ihn aus.
- **checkpoint does not match the expected Mel-Band RoFormer architecture**: Die Datei ist nicht das erwartete Modell.
- **Mel-Band RoFormer needs the Python package '...'**: `librosa` oder `rotary-embedding-torch` ist im Python, das ComfyUI ausführt,
  nicht installiert. Siehe [Python-Pakete](#python-packages).

## Speicher {#memory}

Das Modell folgt der üblichen Speicherverwaltung von ComfyUI: Wenn der Speaker läuft, wird es auf die GPU (oder das Rechengerät von ComfyUI) verschoben,
und sobald Speicher gebraucht wird, wie jedes andere Modell wieder von dort entladen.
