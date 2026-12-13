# Sherpa - Pyannote 3.0 + ERes2Net Base (Modell B) {#sherpa-pyannote-3-0-eres2net-base-model-b}

**Bezeichnung:** `Sherpa - Pyannote 3.0 + ERes2Net Base` · **Stabile ID:** `sherpa_pyannote_3_0_eres2net_base` · **Slot:** B

NexusTools lädt nie etwas herunter und installiert nichts. Sie legen die Dateien selbst ab; der
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) erkennt sie dann automatisch.

## Was das Modell leistet {#what-it-does}

Modell B kombiniert zwei Modelle, die das Paket sherpa-onnx ausführt. Das Segmentierungsmodell von pyannote findet, wo gesprochen wird und
wo der Sprecher wechselt. Das Modell ERes2Net Base macht aus jedem Sprachabschnitt einen Stimmabdruck (ein Embedding), und
Abschnitte mit ähnlichem Abdruck werden zu einem Sprecher zusammengefasst.

- Mit `num_speakers` 0 am Speaker bestimmt es die Zahl der Sprecher selbst. Mit 1–4 bildet es immer genau so viele
  Gruppen, auch wenn es dafür einen echten Sprecher in zwei teilen muss: Geben Sie die Zahl nur vor, wenn Sie sich sicher sind.
- Findet es mehr als vier Sprecher, werden die vier behalten, die am längsten sprechen.
- [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (Modell D) nutzt dieselben zwei Dateien auf andere Weise.

## Erforderliche Dateien {#required-files}

Genau zwei Dateien, mit genau diesen relativen Pfaden:

```
sherpa-onnx-pyannote-segmentation-3-0/model.onnx
3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Verwendet wird nur die `model.onnx` in voller Genauigkeit. `model.int8.onnx`, das Modell ERes2NetV2, die
Community-1-Modelle und alle anderen Dateien werden **nicht** unterstützt und ignoriert.

## Ablageort {#where-to-put-them}

Standardort:

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

Jeder Ordner, der in `extra_model_paths.yaml` für den Modelltyp `diarization` registriert ist, funktioniert ebenfalls:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

NexusTools sucht jeden dieser relativen Pfade genau so in jedem registrierten Ordner `diarization`. Die beiden
Dateien dürfen sogar in verschiedenen registrierten Ordnern liegen, solange jede ihren relativen Pfad behält.

## Quelle / Download {#source-download}

Beide Dateien sind in den GitHub-Releases des Projekts sherpa-onnx veröffentlicht: die **Release-Quelle des Projekts**.
Das Projekt sherpa-onnx hat die Modelle für seine eigene Runtime konvertiert und paketiert. Das sind nicht die Release-Kanäle
der ursprünglichen Modellautoren, und keine der beiden Dateien stammt von einem Mirror.

### 1. Segmentierungsmodell {#1-segmentation-model}

**Release-Quelle des Projekts** (sherpa-onnx). Laden Sie dieses Archiv herunter und entpacken Sie es so, dass der Ordner
`sherpa-onnx-pyannote-segmentation-3-0/` (mit `model.onnx`) in Ihrem
Ordner `diarization` landet:

- **Download:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2>
  (ein `.tar.bz2`-Archiv mit 6.958.444 Bytes)

Das sind die Gewichte von pyannote `segmentation-3.0`, konvertiert nach ONNX (ein portables Modellformat). Die
`LICENSE`-Datei im Archiv ist die MIT-Lizenz (Copyright (c) 2022 CNRS).

**Modellseite** (die Originalgewichte): <https://huggingface.co/pyannote/segmentation-3.0>. Diese Hugging-Face-Seite ist
zugangsbeschränkt: Sie verlangt eine Anmeldung und die Annahme ihrer Bedingungen. Das sherpa-onnx-Archiv oben braucht beides nicht, und es enthält die Datei,
die NexusTools verwendet; das Original-Repository nicht.

### 2. Sprecher-Embedding-Modell {#2-speaker-embedding-model}

**Release-Quelle des Projekts** (sherpa-onnx). Laden Sie diese einzelne Datei in Ihren Ordner `diarization` herunter
(der Release-Tag heißt tatsächlich `speaker-recongition-models`, mit diesem Schreibfehler):

- **Download:** <https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx>
  (39.593.761 Bytes)

**Modellseite** (die Autoren des Modells): das Projekt 3D-Speaker
(<https://github.com/modelscope/3D-Speaker>, Apache-2.0 für den Code); prüfen Sie für die Gewichte die Modellbedingungen
dieses Projekts.

### Lizenzen {#licences}

Das Projekt sherpa-onnx selbst steht unter der Lizenz Apache-2.0 (<https://github.com/k2-fsa/sherpa-onnx>).
Lesen Sie vor der Verwendung die Lizenzbedingungen der Quelle, von der Sie herunterladen.

## Python-Runtime {#python-runtime}

Das Python-Paket `sherpa-onnx` in Version **1.13.8**. Es steht in der `requirements.txt` von NexusTools; wer die Abhängigkeiten
von NexusTools installiert, hat es also. NexusTools installiert es nie ungefragt. Von Hand installieren Sie es so:

```
python -m pip install sherpa-onnx==1.13.8
```

(mit dem Python, das ComfyUI ausführt).

## Im Loader angezeigter Status {#status-shown-in-the-loader}

| Status | Bedeutung |
| --- | --- |
| ✓ Ready | Beide Dateien wurden gefunden, und das Paket `sherpa-onnx` ist verfügbar. |
| Missing model | Keine der beiden Dateien liegt in einem registrierten Ordner `diarization`. |
| Incomplete installation | Eine der beiden Dateien fehlt. |
| Runtime dependency missing | Beide Dateien sind vorhanden, aber das Paket `sherpa-onnx` ist nicht installiert. |

## Fehlerbehebung {#troubleshooting}

- **„Incomplete installation":** Das Segmentierungsmodell muss in seinem eigenen Ordner
  `sherpa-onnx-pyannote-segmentation-3-0/` liegen (das Entpacken des Archivs legt ihn an), die ERes2Net-Datei dagegen
  direkt im Ordner `diarization`.
- **Nach dem Kopieren weiterhin „Missing model":** Prüfen Sie die exakten Namen (unter Linux/macOS zählt die Groß- und Kleinschreibung) und drücken Sie dann
  **Refresh** im Loader (oder kehren Sie zum ComfyUI-Tab zurück), um erneut zu prüfen. Nach einer Änderung an
  `extra_model_paths.yaml` starten Sie ComfyUI neu.
- **„Runtime dependency missing", obwohl Sie das Paket installiert haben:** Es wurde in ein anderes Python installiert
  als das, mit dem ComfyUI läuft. Installieren Sie es mit dem Python von ComfyUI.
