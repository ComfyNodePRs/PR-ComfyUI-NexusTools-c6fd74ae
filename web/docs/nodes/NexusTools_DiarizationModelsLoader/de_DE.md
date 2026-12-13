# Diarization Models Loader - NexusTools {#diarization-models-loader-nexustools}

Hier wählen Sie, mit welchem Diarisierungsmodell der Node [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) die Sprecher auseinanderhält (Sprecherdiarisierung: herausfinden, wer wann spricht), und sehen auf einen Blick, welche Modelle installiert sind. Verbinden Sie den Ausgang `diarization_models` mit dem Eingang `diarization_models` des Speaker.

Der Loader lädt nie etwas herunter, installiert nichts und schlägt nie fehl, nur weil ein Modell fehlt: Er zeigt den Status jedes Modells an, und der Speaker entscheidet bei seiner Ausführung. Ein Workflow, der am Speaker nur **Manual Selection** verwendet, braucht diesen Node nicht.

![Diarization Models Loader mit seinen vier Modellschaltern, SortFormer v2.1 eingeschaltet, jedes Modell Ready, und Refresh](asset/help/nodes/nexustools_diarization_models_loader_01_main.webp)

## Die unterstützten Modelle {#the-supported-models}

| Slot | Modell | Erforderliche Dateien |
| --- | --- | --- |
| **A** (standardmäßig eingeschaltet) | [SortFormer v2.1](#doc/models/sortformer_v2_1) | `diar_streaming_sortformer_4spk-v2.1.onnx` |
| **B** | [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base) | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx` und `3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` |
| **C** | [Nemotron-3 Diarization](#doc/models/nemotron3_diarization) | `Nemotron-3-Diarization.nemo` |
| **D** | [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) | die beiden Dateien von B |

Der Loader sucht genau diese relativen Pfade in jedem Modellordner, der für `diarization` registriert ist:
`ComfyUI/models/diarization/` oder jeder Eintrag `diarization:` in `extra_model_paths.yaml`. Andere Dateien werden
nie verwendet. Alle Download-Links finden Sie unter [Modell-Downloads und Installation](#doc/models/downloads).

## Schalter {#switches}

Der Node zeigt pro Modell einen Schalter und eine Statuszeile, darunter die Schaltfläche **Refresh**. **Es ist höchstens ein Modell eingeschaltet**:
Wenn Sie ein Modell einschalten, werden die anderen ausgeschaltet (eine einzige Änderung, die ein einziges Undo rückgängig macht). Alle dürfen aus sein. Ein neuer Loader
startet mit eingeschaltetem A.

Welches Modell läuft, hängt allein von den Schaltern ab, nie davon, welche Modelle gerade installiert sind. Es gibt **keinen automatischen
Ersatz**:

- Es läuft das eingeschaltete Modell. Ist es nicht verfügbar (siehe [Status](#status) unten), bricht die Ausführung mit einem
  Fehler ab; ersatzweise wird kein anderes Modell verwendet.
- Alle aus: ein Fehler, und zwar dort, wo die Modelle gebraucht werden.
- Ein Workflow, in dem noch mehrere Modelle eingeschaltet sind (gespeichert, bevor die Schalter sich gegenseitig ausschlossen), bricht ebenfalls mit einem Fehler
  ab, der sie nennt: Schalten Sie alle bis auf eines aus.

## Status {#status}

Unter jedem Modell zeigt der Loader einen dieser Status an:

- **✓ Ready** – die Dateien wurden gefunden, und die Python-Pakete sind verfügbar.
- **Missing model** – keine der Dateien des Modells wurde gefunden.
- **Incomplete installation** – einige, aber nicht alle Dateien des Modells wurden gefunden.
- **Runtime dependency missing** – die Dateien sind vorhanden, aber ein Python-Paket, das das Modell braucht, ist nicht installiert.

**Ready** bedeutet, dass die Dateien und das Paket vorhanden sind, nicht, dass das Modell die GPU nutzt: Bei SortFormer (A)
sagen die notes in `segments_info` des Speakers, ob es auf CUDA oder auf der CPU lief, und warum ([SortFormer
v2.1](#doc/models/sortformer_v2_1)).

Während der Prüfung lautet die Zeile **Checking…** und die Schaltfläche **Refreshing…**. **Status unavailable** bedeutet, dass die
Prüfung selbst fehlgeschlagen ist: Drücken Sie **Refresh**, um es erneut zu versuchen. Ein Modell, das nicht bereit ist, zeigt außerdem **Installation
instructions** an, einen Link zur Seite dieses Modells in dieser Hilfe.

Der Status wird direkt von der Festplatte gelesen; eine gerade installierte Datei erscheint also ohne Neustart von ComfyUI. Geprüft
wird erneut, wenn der Node erstellt wird, wenn ein Workflow geladen wird, wenn Sie **Refresh** drücken, wenn Sie
zum ComfyUI-Tab zurückkehren und nach jeder Ausführung, ob erfolgreich oder nicht. **Refresh** ändert nie Ihre Schalter A / B / C / D und verändert nie
Ihren Workflow.

## Installationsanleitung {#installation-instructions}

Klicken Sie neben einem Status auf **Installation instructions**, um diese Hilfe auf der Seite des betreffenden Modells zu öffnen: die
genauen Dateien, Ordner, Download-Quellen und Python-Pakete.

- Modell A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modell B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modell C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modell D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid)
