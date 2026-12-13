# Voice Changer Model Loader - NexusTools {#voice-changer-model-loader-nexustools}

Lädt das Modell zur Stimmumwandlung (Fun-CosyVoice3-0.5B-2512), das der Node [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) verwendet.

Verbinden Sie seinen Ausgang `voice_changer_model` mit dem Eingang `voice_changer_model` des Voice Changer. Installieren Sie das Modell einmal von Hand in einem `cosyvoice`-Modellordner (Schritte unten): NexusTools lädt es nie herunter.

| Eingang / Ausgang | Bedeutung |
| --- | --- |
| `model_name` | Der Modellordner, ausgewählt unter den Ordnern in Ihren `cosyvoice`-Modellordnern. Gibt es keinen, steht hier `(no model found)`. Darunter erscheint ein Hinweis, wenn das gewählte Modell nicht geladen werden kann (siehe [Fehler](#errors)). |
| `voice_changer_model` | Das geladene Modell, nur für den Voice Changer. |

![Voice Changer Model Loader mit dem Modell Fun-CosyVoice3-0.5B-2512](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## Unterstütztes Modell {#supported-model}

Unterstützt wird genau ein Modell: **Fun-CosyVoice3-0.5B-2512** von FunAudioLLM, Hugging-Face-Revision
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`. Der Node verwendet fünf seiner Dateien und prüft vor jeder Umwandlung bei jeder davon die genaue
Größe und die Prüfsumme (SHA-256); sonst wird nichts aus diesem Repository benötigt.

| Datei | Größe (Bytes) | Direkter Download |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Modellseite: <https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512> (ohne Anmeldung).

Das Modell wird durch dieses Repository bestimmt, `FunAudioLLM/Fun-CosyVoice3-0.5B-2512`, nie durch den Namen seines Ordners auf Ihrem
Datenträger: `Fun-CosyVoice3-0.5B`, `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` und `Fun-CosyVoice3-0.5B-2512` sind dasselbe Modell, wenn
sie diese fünf Dateien enthalten. Eine vollständige Kopie des Repositorys (etwa 9,7 GB, mit den Text-to-Speech-Teilen) funktioniert
ebenfalls; der Node liest nur diese fünf.

## Schritt für Schritt installieren {#install-it-step-by-step}

NexusTools lädt nie ein Modell herunter: Sie laden die fünf Dateien einmal von Hand herunter.

**Schritt 1 -- legen Sie den Zielordner an** `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`: Öffnen Sie in Ihrem ComfyUI-Ordner
`models`, legen Sie `cosyvoice` an, falls der Ordner noch nicht existiert, und darin `Fun-CosyVoice3-0.5B-2512`. Ist das Modell
installiert, sieht das genau so aus:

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

Das ist der Ordner eines portablen ComfyUI; registriert Ihre `extra_model_paths.yaml` einen `cosyvoice`-Ordner, können Sie
`Fun-CosyVoice3-0.5B-2512` stattdessen dort anlegen (siehe unten).

**Schritt 2 -- laden Sie** die fünf Dateien über die direkten Links der Tabelle oben **herunter** (zusammen etwa 2,4 GB). Die anderen
Dateien der Modellseite (`llm.pt`, `llm.rl.pt`, `flow.decoder.estimator.fp32.onnx`, ...) werden nicht verwendet: Überspringen Sie sie.

**Schritt 3 -- verschieben Sie die fünf Dateien in den Ordner** aus Schritt 1, direkt hinein, ohne sie umzubenennen (ein Browser kann
einer zweimal heruntergeladenen Datei ` (1)` anhängen: Entfernen Sie diesen Zusatz).

**Schritt 4 -- wählen Sie das Modell aus**: Drücken Sie **R** (oder laden Sie die Seite neu) und wählen Sie dann im Feld `model_name` des
Loaders `Fun-CosyVoice3-0.5B-2512`.

**Schritt 5 -- prüfen Sie es**: Die erste Ausführung prüft die fünf Dateien (Größe und Prüfsumme: einige Sekunden) und lädt dann das
Modell. Fehlt eine Datei oder heißt sie anders, stoppt der Node mit **is incomplete ... (missing: [...])** und nennt sie: Laden Sie sie
erneut herunter (Schritt 2) oder geben Sie ihr wieder ihren genauen Namen (Schritt 3). Stammt eine Datei aus einer anderen Version oder
wurde ihr Download abgebrochen, stoppt er mit **has an unexpected size**: Laden Sie diese Datei erneut herunter.

Was Sie genau einhalten müssen:

- **Die fünf Dateinamen**: Benennen Sie sie nie um. Der Node findet die Dateien über diese Namen.
- **Der Ordnername** `Fun-CosyVoice3-0.5B-2512` ist der empfohlene; ein anderer Name funktioniert auch: Er ist das, was `model_name`
  anzeigt und ein Workflow speichert. Ein vorhandener Ordner wie `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` mit den Dateien in
  `snapshots/<revision>/` oder `snapshots/master/` funktioniert unverändert: Die fünf Dateien dürfen in einem Unterordner des
  Modellordners liegen. Es müssen echte Dateien sein: Ein Hugging-Face-Cache, dessen Snapshot nur Links nach `blobs/` enthält (Linux,
  macOS), wird nicht gelesen -- kopieren Sie die fünf Dateien in einen eigenen Ordner.
- **Ein Workflow von einem anderen Rechner** nennt den Ordner jenes Rechners: Heißt Ihrer anders, zeigt der Loader *Model '...' is not
  available*. Wählen Sie Ihren Ordner in `model_name` und speichern Sie den Workflow; NexusTools ersetzt den Namen nie von selbst.
- **Ein Modell pro Ordner**: Ein Modellordner mit zwei vollständigen Kopien der fünf Dateien wird abgelehnt (mehrdeutig).

Ein in `extra_model_paths.yaml` eingetragener `cosyvoice`-Ordner funktioniert genauso (starten Sie ComfyUI nach dem Bearbeiten dieser
Datei neu). Siehe auch [Modell-Downloads und Installation](#doc/models/downloads).

Durchsucht werden alle registrierten `cosyvoice`-Ordner, `ComfyUI/models/cosyvoice/` eingeschlossen, und `model_name` listet die
Modellordner aller dieser Ordner: Ein gemeinsamer Ordner ist nicht nötig.

## Python-Pakete {#python-packages}

Zwei kleine Teile des Modells (der Sprach-Tokenizer und das Sprecher-Embedding) laufen mit dem Python-Paket `onnxruntime` auf der CPU.
Es steht bewusst nicht in der `requirements.txt` von NexusTools, weil es in mehreren Varianten erscheint, die sich nicht gemeinsam
installieren lassen: Installieren Sie die Variante, die zu Ihrem Rechner passt, in dem Python, das ComfyUI ausführt. Ohne das Paket lädt
NexusTools trotzdem; nur dieser Node schlägt bei der Ausführung fehl und nennt das fehlende Paket.

## Fehler {#errors}

Der Loader zeigt diese Probleme selbst an, in Orange unter `model_name`, sobald der Workflow geöffnet oder das Modell geändert wird
(ein geöffneter Workflow zeigt sie zusätzlich einmal als Benachrichtigung). Ein Run, der den Loader braucht, hält vor jeder Ausführung
mit demselben Text an; ein Loader, den eine Pause aus dem Run herauslässt, wird erst geprüft, wenn er läuft.

- **No CosyVoice3 model found in the 'cosyvoice' model folders**: Keiner der Ordner, die ComfyUI für `cosyvoice` registriert (die
  Meldung listet sie auf), enthält einen Modellordner. Führen Sie die Schritte 1 bis 4 oben in einem davon aus.
- **Model '...' is not available**: Der Workflow nennt einen Modellordner, der hier nicht installiert ist (auf einem anderen Rechner
  gespeichert, umbenannt oder entfernt). Wählen Sie in `model_name` ein installiertes Modell (die Meldung listet sie auf) oder
  installieren Sie das fehlende, und speichern Sie dann den Workflow.
- **is incomplete ... (missing: [...])**: Der Modellordner enthält nicht alle fünf Dateien; die Meldung nennt die fehlenden. Laden
  Sie sie herunter (Schritt 2) und legen Sie sie neben die anderen (Schritt 3).
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file**: Eine Datei stammt aus einer anderen
  Version, ist eine umbenannte andere Datei, oder ihr Download wurde abgebrochen. Laden Sie diese Datei über ihren Link oben erneut herunter.
- **is ambiguous**: Zwei Unterordner des Modellordners enthalten jeweils die fünf Dateien (behalten Sie einen), oder ein Modellordner
  dieses Namens existiert in mehreren `cosyvoice`-Modellordnern (behalten Sie einen oder benennen Sie einen um).
- **needs the Python package 'onnxruntime'**: siehe [Python-Pakete](#python-packages).

Das Modell folgt der üblichen Speicherverwaltung von ComfyUI: Es wird auf das Rechengerät von ComfyUI geladen, wenn der Voice Changer
umwandelt, und wie jedes andere Modell wieder ausgelagert.
