# Nemotron-3 Diarization (Modell C) {#nemotron-3-diarization-model-c}

**Bezeichnung:** `Nemotron-3 Diarization` · **Stabile ID:** `nemotron3_diarization` · **Slot:** C

NexusTools lädt nie etwas herunter und installiert nichts. Sie legen die Datei selbst ab; der
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) erkennt sie dann automatisch.

Modell C ist standardmäßig **ausgeschaltet**: Schalten Sie es im Loader ein, um es zu verwenden (der Loader schaltet dann die anderen Modelle aus).

## Was das Modell leistet {#what-it-does}

Modell C ist NVIDIAs Nemotron-3 Diarization, ein neueres Modell aus derselben Familie wie SortFormer (Modell A); NexusTools führt es
selbst mit `torch` aus.

- Es erkennt, wenn zwei Personen gleichzeitig sprechen: Diese überlappende Sprache bleibt in den Spuren beider Sprecher erhalten.
- Mit `num_speakers` 0 am Speaker ermittelt es die Zahl der Sprecher selbst und behält höchstens vier, nämlich die, die am meisten
  sprechen. Mit 1–4 behält es nur so viele; es erfindet nie einen Sprecher, den es nicht gehört hat.
- Es läuft auf der GPU, unter der üblichen Speicherverwaltung von ComfyUI, und wird wie jedes andere Modell entladen, wenn Speicher gebraucht wird.

## Erforderliche Datei {#required-file}

Genau eine Datei, mit genau diesem Namen:

```
Nemotron-3-Diarization.nemo
```

Andere Dateien (zum Beispiel eine `.gguf`-Konvertierung) werden **nicht** unterstützt und ignoriert.

## Ablageort {#where-to-put-it}

Standardort:

```
ComfyUI/
└── models/
    └── diarization/
        └── Nemotron-3-Diarization.nemo
```

Jeder Ordner, der in `extra_model_paths.yaml` für den Modelltyp `diarization` registriert ist, funktioniert ebenfalls. NexusTools
sucht genau diesen Dateinamen in jedem registrierten Ordner `diarization`; es durchsucht keine Ordner und öffnet keine
anderen Dateien.

## Quelle / Download {#source-download}

- **Modellseite:** <https://huggingface.co/nvidia/Nemotron-3-Diarization> (NVIDIA)
- **Download:** <https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo>
  (198.676.480 Bytes; keine Anmeldung nötig)

Das Repository ist NVIDIAs eigene Veröffentlichung, unter der Lizenz **OpenMDW 1.1**, die seine Model Card nennt. Es enthält außerdem eine
Datei `model.safetensors` für Hugging Face Transformers: NexusTools liest sie nicht, laden Sie also die `.nemo`-Datei herunter. Es gibt auch ein
Repository `Nemotron-3-Diarization-preview`: eine zugangsbeschränkte Vorabversion (Early Access), nicht die Datei, die NexusTools
unterstützt. Lesen Sie vor der Verwendung die Lizenzbedingungen der Quelle.

## Python-Runtime {#python-runtime}

Nichts zu installieren: Das Modell läuft mit `torch` und `torchaudio`, die ComfyUI bereits mitbringt. Es verwendet
weder NeMo noch Transformers.

## Im Loader angezeigter Status {#status-shown-in-the-loader}

| Status | Bedeutung |
| --- | --- |
| ✓ Ready | Die Datei wurde gefunden, und `torchaudio` ist verfügbar. |
| Missing model | Die Datei liegt in keinem registrierten Ordner `diarization`. |
| Runtime dependency missing | Die Datei ist vorhanden, aber das Paket `torchaudio` ist nicht verfügbar. |

## Fehlerbehebung {#troubleshooting}

- **Nach dem Kopieren der Datei weiterhin „Missing model":** Prüfen Sie den exakten Namen (unter Linux/macOS zählt die Groß- und Kleinschreibung)
  und ob die Datei direkt im Ordner `diarization` liegt, nicht in einem Unterordner. Drücken Sie **Refresh** im
  Loader (oder kehren Sie zum ComfyUI-Tab zurück), um erneut zu prüfen.
- **Ready, aber die Ausführung meldet einen Checkpoint-Fehler:** Die Datei ist nicht der Diarisierungs-Checkpoint Nemotron-3, den
  NexusTools unterstützt. Beim ersten Einsatz des Modells prüft NexusTools jedes Gewicht in der Datei.
