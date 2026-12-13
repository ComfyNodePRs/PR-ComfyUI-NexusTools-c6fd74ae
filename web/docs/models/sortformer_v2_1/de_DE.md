# SortFormer v2.1 (Modell A) {#sortformer-v2-1-model-a}

**Bezeichnung:** `SortFormer v2.1` · **Stabile ID:** `sortformer_v2_1` · **Slot:** A

NexusTools lädt nie etwas herunter und installiert nichts. Sie legen die Datei selbst ab; der
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) erkennt sie dann automatisch.

## Was das Modell leistet {#what-it-does}

Modell A ist NVIDIAs Streaming-Modell SortFormer, darauf trainiert, bis zu vier Sprecher auseinanderzuhalten. Mit diesem Modell
startet ein neuer Loader.

- Es erkennt, wenn zwei Personen gleichzeitig sprechen: Diese überlappende Sprache bleibt in den Spuren beider Sprecher erhalten.
- Mit `num_speakers` 0 am Speaker ermittelt es die Zahl der Sprecher selbst. Mit 1–4 behält es nur so viele, nämlich die,
  die am meisten sprechen; es erfindet nie einen Sprecher, den es nicht gehört hat, nur um die Zahl zu erreichen.
- Es läuft mit einem funktionierenden `onnxruntime-gpu`-Build auf der GPU, sonst auf der CPU: siehe [Wo es läuft](#where-it-runs).

## Erforderliche Datei {#required-file}

Genau eine Datei, mit genau diesem Namen:

```
diar_streaming_sortformer_4spk-v2.1.onnx
```

Andere SortFormer-Dateien (zum Beispiel `sortformer.onnx` oder die Exporte `v2` / `v1`) werden **nicht**
unterstützt und ignoriert.

## Ablageort {#where-to-put-it}

Standardort:

```
ComfyUI/
└── models/
    └── diarization/
        └── diar_streaming_sortformer_4spk-v2.1.onnx
```

Jeder Ordner, der in `extra_model_paths.yaml` für den Modelltyp `diarization` registriert ist, funktioniert ebenfalls:

```yaml
comfyui:
    base_path: /path/to/your/models/
    diarization: diarization/
```

Mit diesem Eintrag gehört die Datei nach `/path/to/your/models/diarization/`. NexusTools sucht genau diesen
Dateinamen in jedem registrierten Ordner `diarization`; es durchsucht keine Ordner und öffnet keine anderen Dateien.

## Quelle / Download {#source-download}

- **Modellseite:** <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1>
- **Download:** <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx>
  (die unten aufgeführte ONNX-Konvertierung aus der Community; keine Anmeldung nötig)

NexusTools braucht eine ONNX-Datei (ein portables Modellformat) mit genau dem Namen `diar_streaming_sortformer_4spk-v2.1.onnx` und
**492,242,946 bytes**, also den Export, mit dem es getestet wurde. Diese Datei ist eine **Community-Konvertierung** von
NVIDIAs Streaming-Modell SortFormer, keine Veröffentlichung von NVIDIA. Die folgenden Quellen sagen, was jede einzelne ist:

| Typ | Quelle | Hinweise |
| --- | --- | --- |
| **Offizielle Quelle** (das Originalmodell und seine Lizenz) | <https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1> | NVIDIAs `diar_streaming_sortformer_4spk-v2.1`, veröffentlicht unter der **NVIDIA Open Model License** (<https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/>). Von hier stammen das Modell und seine Lizenz. Die Dateien dort sind der originale `.nemo`-Checkpoint (`diar_streaming_sortformer_4spk-v2.1.nemo`), nicht die ONNX-Datei, die NexusTools braucht: Laden Sie diese Datei von einer der folgenden Quellen herunter. |
| **Community-ONNX-Konvertierung** (die Datei, mit der NexusTools getestet wurde) | <https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx> | Nicht von NVIDIA veröffentlicht. Bietet eine Datei mit genau dem Namen `diar_streaming_sortformer_4spk-v2.1.onnx` und 492.242.946 Bytes an. |
| **Mirror** (Drittanbieter) | <https://huggingface.co/altunenes/modelsfolder> | Nicht von NVIDIA veröffentlicht. Bietet ebenfalls eine Datei mit demselben Namen und derselben Größe an. |

Laden Sie die `.onnx`-Datei über den Tab „Files" des Repositorys herunter. Eine passende Größe beweist nicht, dass es die richtige Datei ist:
Beim ersten Einsatz prüft NexusTools, ob die Ein- und Ausgänge des Modells die erwarteten sind, und meldet bei einem inkompatiblen Export einen
klaren Fehler. Lesen Sie vor der Verwendung die Lizenzbedingungen der Quelle, von der Sie herunterladen.

## Python-Runtime {#python-runtime}

Das Python-Paket `onnxruntime`, in **einem** Build. ComfyUI selbst enthält es nicht, und es steht nicht in der
`requirements.txt` von NexusTools; NexusTools installiert es also nicht für Sie.

- **NVIDIA-GPU:** `onnxruntime-gpu`, gebaut für dieselbe CUDA-Hauptversion wie Ihr PyTorch (`1.32.0` für CUDA 13; `1.26.0`
  für CUDA 12, noch nicht getestet). Unter Windows prüft und repariert `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) das für Sie, mit
  einer Sicherung: siehe [ONNX-Runtime-Prüfung](#doc/models/downloads).
- **Andere Rechner:** `onnxruntime` (CPU) oder der Build, der zu Ihrer Hardware passt.

```
python -m pip install --no-deps onnxruntime-gpu==1.32.0
```

(mit dem Python, das ComfyUI ausführt, bei geschlossenem ComfyUI). Installieren Sie nie einen zweiten Build neben dem ersten:
Sie teilen sich einen Ordner und überschreiben gegenseitig ihre Dateien.

## Wo es läuft {#where-it-runs}

Auf einer NVIDIA-GPU verwendet NexusTools automatisch die GPU, sonst die CPU; es gibt keine Einstellung dafür. Die erste der
`notes` in `segments_info` des Speakers sagt, wo es lief: `sortformer_v2_1 ran on CUDA (ONNX Runtime 1.32.0)` oder
`... on CPU`. Ist eine NVIDIA-GPU verfügbar, lief SortFormer aber auf der CPU, folgt eine Warnung mit der Ursache, und
dieselbe Warnung wird beim Laden des Modells in die ComfyUI-Konsole geschrieben. Eine weitere Warnung erscheint, wenn mehrere
ONNX-Runtime-Builds installiert sind.

Jeder SortFormer-Lauf schreibt außerdem eine Zeile in die Konsole, auch wenn das geladene Modell wiederverwendet wird:

```
[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0
```

`CUDA` (oder `CPU`) ist das Hauptgerät der ONNX-Runtime-Sitzung des Modells. Das bedeutet nicht, dass jede Operation dort
läuft: ONNX Runtime belässt einige kleine Form- und Indexoperationen absichtlich auf der CPU und führt den Rest,
einschließlich der rechenintensiven Arbeit, auf der GPU aus.

## Im Loader angezeigter Status {#status-shown-in-the-loader}

| Status | Bedeutung |
| --- | --- |
| ✓ Ready | Die Datei wurde gefunden, und `onnxruntime` ist verfügbar. |
| Missing model | Die Datei liegt in keinem registrierten Ordner `diarization`. |
| Runtime dependency missing | Die Datei ist vorhanden, aber das Paket `onnxruntime` ist nicht installiert. |

## Fehlerbehebung {#troubleshooting}

- **Nach dem Kopieren der Datei weiterhin „Missing model":** Prüfen Sie den exakten Namen (unter Linux/macOS zählt die Groß- und Kleinschreibung)
  und ob die Datei direkt im Ordner `diarization` liegt, nicht in einem Unterordner. Drücken Sie **Refresh** im
  Loader (oder kehren Sie zum ComfyUI-Tab zurück), um erneut zu prüfen.
- **Ready, aber die Ausführung meldet einen Fehler zu den Ein- oder Ausgängen des Modells:** Die Datei ist nicht der Streaming-Export
  von SortFormer v2.1. Verwenden Sie die Datei aus der oben genannten Quelle.
- **`ran on CPU` mit einer NVIDIA-GPU:** Die Warnung in `notes` nennt den Grund. *No CUDA support*: Ein CPU-, OpenVINO- oder
  DirectML-Build ist installiert. *CUDA provider could not start*: Der `onnxruntime-gpu`-Build ist für eine andere
  CUDA-Version als PyTorch. Unter Windows führen Sie `NexusTools-Setup.bat` (NexusTools Setup & Model Manager) aus, um es zu prüfen und zu reparieren.
- **Es lief auf der GPU, nach der Installation eines Custom Nodes dann auf der CPU:** Dieser Node hat einen anderen
  ONNX-Runtime-Build über Ihren installiert. Reparieren Sie es wie oben; die Blacklist von ComfyUI-Manager kann das beim
  nächsten Mal verhindern (siehe [Modelle herunterladen und installieren](#doc/models/downloads)).
- **Der Eintrag `diarization` in `extra_model_paths.yaml` bewirkt nichts:** Starten Sie ComfyUI nach dem
  Bearbeiten dieser Datei neu.
