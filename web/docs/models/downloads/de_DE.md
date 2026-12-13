# Modell-Downloads und Installation {#model-downloads-installation}

Hier finden Sie jede Modelldatei, die NexusTools verwenden kann, mit ihrem Download-Link und ihrem Ablageort. Laden Sie jede Datei selbst herunter und legen Sie sie
innerhalb Ihres ComfyUI-Ordners genau dort ab, wo ihr Verzeichnisbaum es zeigt: Die Nodes laden nie etwas herunter und installieren nichts. Unter Windows kann der optionale [NexusTools Setup & Model Manager](#nexustools-setup-model-manager-windows) das für Sie erledigen.

Sie brauchen nur die Modelle der Nodes, die Sie tatsächlich verwenden: Mel-Band RoFormer und ein Diarisierungsmodell für
[Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization), Fun-CosyVoice3 für den
[Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

## Mel-Band RoFormer {#mel-band-roformer}

**Download:** [MelBandRoformer_fp16.safetensors](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors)

**Installation:**

```
ComfyUI/
└── models/
    └── audio_separation/
        └── MelBandRoformer_fp16.safetensors
```

## SortFormer v2.1 {#sortformer-v2-1}

**Download:** [diar_streaming_sortformer_4spk-v2.1.onnx](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)

**Installation:**

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

## Sherpa - Pyannote 3.0 + ERes2Net Base {#sherpa-pyannote-3-0-eres2net-base}

**Download:**

- [sherpa-onnx-pyannote-segmentation-3-0.tar.bz2](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2)
- [3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)

**Installation:** Entpacken Sie das `.tar.bz2`-Archiv in `diarization/`: Dabei entsteht der
Ordner `sherpa-onnx-pyannote-segmentation-3-0/` mit seiner `model.onnx`. Legen Sie die andere `.onnx`-Datei neben diesen Ordner.

```
ComfyUI/
└── models/
    └── diarization/
        ├── sherpa-onnx-pyannote-segmentation-3-0/
        │   └── model.onnx
        └── 3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx
```

## Nemotron-3 Diarization {#nemotron-3-diarization}

**Download:** [Nemotron-3-Diarization.nemo](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)

**Installation:**

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

## ERes2Net Fixed Centroids {#eres2net-fixed-centroids}

**Download:** nichts weiter. Das Modell verwendet die beiden Dateien von
[Sherpa - Pyannote 3.0 + ERes2Net Base](#sherpa-pyannote-3-0-eres2net-base), installiert wie dort gezeigt: Einmal installiert,
dienen sie beiden Modellen.

## Fun-CosyVoice3-0.5B-2512 {#fun-cosyvoice3-0-5b-2512}

**Download:** die fünf Dateien (Hugging-Face-Revision `29e01c4`, etwa 2,4 GB; die übrigen Dateien des Modells werden nicht verwendet): [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml), [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt), [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt), [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx), [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx)

**Installation:**

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```

Behalten Sie die fünf Dateinamen bei; `Fun-CosyVoice3-0.5B-2512` ist der empfohlene Ordnername. Die einzelnen Schritte, die Fehlermeldungen und das benötigte Paket `onnxruntime`: [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader).

Der Ordner kann statt in `ComfyUI/models/` auch in einem `cosyvoice`-Ordner aus `extra_model_paths.yaml` liegen. Seinen Namen wählen Sie: `Fun-CosyVoice3-0.5B` oder `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` enthalten dasselbe Modell, wenn diese fünf Dateien darin liegen, und eine vollständige Kopie des Repositorys (etwa 9,7 GB) funktioniert ebenfalls; gelesen werden nur diese fünf Dateien.

## NexusTools Setup & Model Manager (Windows) {#nexustools-setup-model-manager-windows}

Ein optionales Windows-Fenster, das diese Modelle installiert, prüft und entfernt, ONNX Runtime für NVIDIA-GPUs prüft und
repariert und seine Sicherungen wiederherstellt. Ohne Ihre Bestätigung ändert es nichts. Alles, was es tut, geht auch von Hand,
wie oben beschrieben. Das Fenster ist auf Englisch: Seine Schaltflächen sind hier so genannt, wie es sie anzeigt.

**Bevor Sie beginnen:** NexusTools und seine Python-Abhängigkeiten (`requirements.txt`) müssen bereits installiert sein. Das Setup
installiert sie nicht, ebenso wenig `torch` oder `torchaudio`.

**Starten:** Schließen Sie ComfyUI und doppelklicken Sie dann auf `NexusTools-Setup.bat` im Ordner `NexusTools-Setup` von
NexusTools (`ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\`), dort, wo die Datei liegt: Es gibt nichts zu kopieren
oder zu installieren. Es arbeitet mit der ComfyUI-Installation, die es enthält, unabhängig vom aktuellen Ordner, und sucht nie nach
einer anderen: der portablen Windows-Version (`python_embeded` neben dem Ordner `ComfyUI`) oder einer Standardinstallation
(`ComfyUI\venv` oder `ComfyUI\.venv`). Findet es keine oder mehrere dieser Python-Umgebungen, erklärt es den Grund und rät nicht.
Es braucht keine Administratorrechte und ändert keine Systemeinstellung. ComfyUI Desktop wird nicht unterstützt: Installieren Sie
die Dateien von Hand, was immer möglich bleibt.

| Bereich | Was er zeigt und tut |
| --- | --- |
| **Overview** | Der Zustand der Installation, beim Öffnen des Fensters geprüft (nur lesend): ComfyUI und Python, GPU und Treiber, PyTorch / CUDA, ONNX Runtime, die Modelle, die Modellordner und die Sicherungen. **Run the diagnostics again** prüft erneut. |
| **Models** | Die Modellgruppen: Mel-Band RoFormer, SortFormer v2.1 (A), Sherpa / ERes2Net Fixed Centroids (B / D, eine Gruppe: Sie teilen ihre Dateien), Nemotron-3 Diarization (C) und Fun-CosyVoice3. Jede ist *Installed*, *Missing* oder *Incomplete*, mit Ort und Größe. Gruppen auswählen, dann **Install selected** oder **Remove selected**. |
| **ONNX Runtime** | Die [Prüfung und optionale Reparatur](#onnx-runtime-check-windows) von ONNX Runtime und der Schutz in ComfyUI-Manager. |
| **Paths** | Die Modellordner, die ComfyUI für `audio_separation`, `diarization` und `cosyvoice` verwendet, in der Reihenfolge, in der es sie durchsucht, und `extra_model_paths.yaml`. |
| **Backups** | Die ONNX-Runtime-Sicherungen und **Restore…** für eine gültige Sicherung (siehe [Sicherung und Wiederherstellung](#backup-and-rollback)). |

**Show log** hält jede Prüfung und jede Änderung fest, mit dem Pfad jeder Datei; **Copy all** kopiert das Protokoll.

### Modelle installieren {#installing-models}

- Jede Datei wird anhand ihrer genauen Größe und ihres SHA-256 mit der unterstützten Datei verglichen. Das Segmentierungs-
  `model.onnx` von B und D hat keine veröffentlichte Prüfsumme: Es wird nur als vorhanden gemeldet.
- Jede Datei wird über die Links oben heruntergeladen, festgelegt auf eine bestimmte Revision oder Version, als `<Name>.part`,
  geprüft und dann umbenannt. **Cancel** behält die `.part`-Datei: Die nächste Installation setzt den Download fort.
- Eine gültige Datei wird nie erneut heruntergeladen. Eine ungültige Datei wird nie ersetzt: Verschieben oder löschen Sie sie
  zuerst selbst. Vorhandene Modelle werden nie verschoben.
- Fun-CosyVoice3 wird mit den Regeln des Voice Changer Model Loader selbst geprüft, daher zählt auch ein anderer Ordnername (etwa
  `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` oder eine Struktur `snapshots/<Revision>/`). Downloads landen in
  `Fun-CosyVoice3-0.5B-2512`.

### Externe Modellordner {#external-model-folders}

Modelle können außerhalb von `ComfyUI\models\` liegen, zum Beispiel auf einem anderen Laufwerk. ComfyUI findet sie über
`ComfyUI\extra_model_paths.yaml`, und die NexusTools-Loader verwenden die dort eingetragenen Ordner `audio_separation`,
`diarization` und `cosyvoice` in der Reihenfolge von ComfyUI: zuerst Abschnitte mit `is_default: true`, dann die übrigen in der
Reihenfolge der Datei, dann `ComfyUI\models\`. Verwendet wird der erste Ordner, der eine Datei enthält. Das Setup prüft alle, bevor
es einen Download anbietet.

**Installieren:**

- **Ohne `extra_model_paths.yaml`:** Die Modelle kommen ohne Rückfrage direkt nach `ComfyUI\models\…`. Es wird keine Datei angelegt.
- **Mit `extra_model_paths.yaml`:** Ein einziges Fenster bietet zwei Möglichkeiten, jede mit ihren genauen Ordnern: **Install in
  the external models directory** (der `base_path` Ihrer Datei oder die Ordner, die sie bereits einträgt) und **Install in the
  default ComfyUI models directory**. Bei mehreren externen Ordnern wird jeder angeboten. Eine Möglichkeit, die nicht nutzbar ist,
  erscheint ausgegraut, mit dem Grund. Eine unlesbare Datei stoppt die Installation mit ihrem Fehler: Die Modelle landen nie
  stillschweigend woanders.
- **Wer den externen Ordner wählt**, trägt ohne zweite Rückfrage auch ein, was ComfyUI noch nicht kennt: nur die Modelltypen, die
  die gewählten Modelle brauchen. Die **Details** zeigen vorher die genauen Zeilen, zum Beispiel:

```yaml
nexustools:
    base_path: 'D:/AI/Models/'
    diarization: diarization/
```

- Vorhandene Einträge werden weiterverwendet, nichts wird doppelt eingetragen. Die Zeilen kommen in einen Abschnitt `nexustools`
  (einen neuen am Ende der Datei oder den, den das Setup früher angelegt hat); Ihre eigenen Abschnitte werden nie bearbeitet. Nur
  die Ordner der benötigten Modelltypen werden angelegt. Die Wahl des Standardordners lässt die Datei unverändert.
- Die Datei wird zuerst nach `backup\NexusTools\configuration\<Datum-Uhrzeit>\` gesichert. Der Rest bleibt Byte für Byte erhalten
  (Kommentare, Formatierung, Kodierung, Zeilenenden), die neue Datei wird geprüft, bevor sie die alte in einem Schritt ersetzt, und
  nichts wird geschrieben, wenn sich die Datei inzwischen geändert hat.
- Starten Sie ComfyUI danach neu: Es liest `extra_model_paths.yaml` nur beim Start (R zu drücken genügt nicht).

**Entfernen:** Die Bestätigung listet jede Datei mit ihrer Größe auf und dann, was mit jedem externen Ordner geschieht:

- **Danach leer:** Der Ordner wird entfernt, ebenso seine Zeile im Abschnitt `nexustools` (und der Abschnitt selbst, sobald er leer ist).
- **Andere Dateien bleiben** oder **andere NexusTools-Modelle**: Nur die gewählten Dateien werden gelöscht; der Ordner und seine
  Zeile bleiben.
- Der Basisordner selbst, Verknüpfungen und Junctions sowie Ordner, die Ihre eigenen Abschnitte eintragen, werden nie entfernt.
  Ein Ordner wird erst entfernt, wenn er leer ist, nie mitsamt Inhalt.

Das Entfernen ist endgültig (kein Papierkorb). Ordner, die auf der ComfyUI-Befehlszeile angegeben werden
(`--extra-model-paths-config`, `--base-directory`), sieht das Setup nicht; bei der portablen Version warnt es, wenn ein Startskript
sie verwendet.

### ONNX-Runtime-Prüfung (Windows) {#onnx-runtime-check-windows}

Der Bereich **ONNX Runtime** verwendet das Python Ihres ComfyUI und testet mit einem winzigen eingebauten Modell, ob ONNX Runtime
wirklich auf Ihrer NVIDIA-GPU läuft. Er liest nicht nur die Liste der Provider: Diese Liste zeigt CUDA auch dann, wenn dessen Dateien
nicht geladen werden können.

- Alles funktioniert, oder es gibt keine NVIDIA-GPU: Er meldet es. ONNX Runtime bleibt, wie es ist.
- Ein Problem wird gefunden (ONNX Runtime nicht installiert, ein reiner CPU-, OpenVINO- oder DirectML-Build, mehrere Builds, die
  sich gegenseitig überschreiben, oder ein Build für eine andere CUDA-Version): Das Setup erklärt es, listet die Custom Nodes auf,
  die einen anderen Build verlangen, und bietet **Repair ONNX Runtime** (oder **Install ONNX Runtime**) an.
- PyTorch lässt sich nicht laden, oder es gibt keinen getesteten Build für Ihre CUDA-Version: Die Prüfung erklärt den Grund und
  bietet keine Reparatur an.

Die Reparatur, nur nach Ihrer Bestätigung:

1. Bittet Sie, ComfyUI zu schließen: Sie wartet, solange ein Programm diese Python-Umgebung noch verwendet, und prüft unmittelbar
   vor dem Entfernen oder Installieren erneut. Ein ComfyUI, das ein anderer Windows-Benutzer oder ein Administrator gestartet hat,
   ist nicht sichtbar: Schließen Sie es selbst.
2. Kopiert jede ONNX-Runtime-Datei und ihre Paketdaten nach `backup\NexusTools\onnxruntime\<Datum-Uhrzeit>\`, prüft jede Kopie
   gegen das Original (SHA-256) und schreibt `ROLLBACK.bat` und `manifest.json` dazu. Schlägt die Sicherung fehl, wird nichts geändert.
3. Entfernt jeden ONNX-Runtime-Build und installiert dann den `onnxruntime-gpu`-Build für die CUDA-Version Ihres PyTorch (Tabelle
   unten) mit `--no-deps`: Kein anderes Paket wird installiert, aktualisiert oder entfernt.
4. Führt den GPU-Test erneut aus. Schlagen die Installation oder der Test fehl, stellt sie den vorherigen Zustand selbst wieder her
   und prüft ihn.

Während sie die Python-Umgebung ändert, kann die Reparatur nicht abgebrochen und das Fenster nicht geschlossen werden.

| PyTorch | Installierter Build | Status |
| --- | --- | --- |
| CUDA 13 | `onnxruntime-gpu==1.32.0` | getestet |
| CUDA 12 | `onnxruntime-gpu==1.26.0` | noch nicht auf einem CUDA-12-Rechner getestet; GPU-Test und automatische Wiederherstellung gelten trotzdem |
| andere | keiner: Die Reparatur wird nicht angeboten | |

Die Reparatur lädt etwa 160–230 MB von PyPI herunter. Das Paket ist nicht per Hash festgelegt: pip vertraut seinem Paketindex.

### Sicherung und Wiederherstellung {#backup-and-rollback}

Jede Reparatur hat ihren eigenen Sicherungsordner in `backup\NexusTools\onnxruntime\` im Installationsordner: neben
`python_embeded` bei der portablen Version, im Ordner `ComfyUI` bei einer Standardinstallation. Um zum Zustand vor einer Reparatur
zurückzukehren, schließen Sie ComfyUI und verwenden **Restore…** im Bereich **Backups**: Es entfernt das aktuelle ONNX Runtime,
legt die gesicherten Dateien zurück und prüft jede gegen `manifest.json`. Ein Doppelklick auf `ROLLBACK.bat` in diesem Ordner
bewirkt dasselbe.

Eine Wiederherstellung wird abgelehnt und ändert nichts, wenn ONNX Runtime nach der Reparatur geändert wurde (etwa durch ein
anderes Installationsprogramm oder einen Custom Node) oder wenn der Sicherungsordner an einen anderen Ort oder in eine andere
Installation kopiert oder verschoben wurde: Sie würde dann mehr als die Reparatur rückgängig machen oder auf die falsche Installation
wirken. Ohne brauchbaren Sicherungsordner sieht eine manuelle Reparatur so aus: ComfyUI schließen,
`python -m pip uninstall onnxruntime onnxruntime-gpu onnxruntime-openvino onnxruntime-directml` ausführen, dann
`python -m pip install --no-deps onnxruntime-gpu==<Version aus der Tabelle>`, mit dem Python, das ComfyUI ausführt.

Sicherungen des früheren Konsolen-Downloaders bleiben in `ComfyUI\models\_nexustools_onnxruntime_backup\`: Der Bereich
**Backups** zeigt sie, und sie werden weder verschoben noch geändert. Nichts löscht Sicherungen: Löschen Sie die Ordner, die Sie
nicht mehr brauchen.

### Schutz in ComfyUI-Manager (optional) {#protection-in-comfyui-manager-optional}

Nach einer erfolgreichen Reparatur kann das Setup `onnxruntime`, `onnxruntime-openvino` und `onnxruntime-directml` in die
`pip_blacklist.list` von ComfyUI-Manager eintragen, in jedem Manager-Ordner, den es findet, damit Manager sie nicht mit einem
anderen Custom Node erneut installiert. Es zeigt die Zeilen vorher; vorhandene Zeilen bleiben, nur fehlende werden ergänzt.
Seine Grenzen:

- Nur Installationen durch ComfyUI-Manager (sein Fenster und `cm-cli`) lesen diese Datei. Manuelle `pip`- oder `uv`-Befehle, die
  `install.py` eines Custom Node und andere Installationsprogramme ignorieren sie.
- Die Kopie im Ordner der Python-Pakete (`comfyui_manager`) wird gelöscht, wenn ComfyUI-Manager aktualisiert oder neu installiert
  wird: Öffnen Sie das Setup erneut, um nachzusehen.
- Ein Node, der OpenVINO- oder DirectML-Beschleunigung braucht, läuft dann auf der CPU.
- Zum Rückgängigmachen löschen Sie diese Zeilen.

### Grenzen {#limits}

- Windows 10 (1803 oder neuer) und 11, portable Version oder Standardinstallation. ComfyUI Desktop, Linux und macOS: Installieren
  Sie die Dateien von Hand.
- Eine Gruppenrichtlinie, die die PowerShell-Ausführungsrichtlinie erzwingt, verhindert, dass sich das Fenster öffnet.

---

Ein Ordner `diarization`, `audio_separation` oder `cosyvoice`, der in `extra_model_paths.yaml` eingetragen ist, funktioniert ebenfalls; starten Sie ComfyUI neu, nachdem Sie
diese Datei bearbeitet haben. Lizenzen, Python-Pakete und Fehlerbehebung: [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel),
[SortFormer v2.1](#doc/models/sortformer_v2_1), [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base),
[Nemotron-3 Diarization](#doc/models/nemotron3_diarization), [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).
