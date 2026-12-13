<p align="center">
<a href="../README.md"><img src="../web/asset/help/flags/gb.svg" width="20" height="15" alt=""> English</a> &nbsp;·&nbsp;
<img src="../web/asset/help/flags/de.svg" width="20" height="15" alt=""> <strong>Deutsch</strong> &nbsp;·&nbsp;
<a href="README.es.md"><img src="../web/asset/help/flags/es.svg" width="20" height="15" alt=""> Español</a> &nbsp;·&nbsp;
<a href="README.fr.md"><img src="../web/asset/help/flags/fr.svg" width="20" height="15" alt=""> Français</a> &nbsp;·&nbsp;
<a href="README.it.md"><img src="../web/asset/help/flags/it.svg" width="20" height="15" alt=""> Italiano</a> &nbsp;·&nbsp;
<a href="README.ja.md"><img src="../web/asset/help/flags/jp.svg" width="20" height="15" alt=""> 日本語</a> &nbsp;·&nbsp;
<a href="README.ko.md"><img src="../web/asset/help/flags/kr.svg" width="20" height="15" alt=""> 한국어</a> &nbsp;·&nbsp;
<a href="README.zh.md"><img src="../web/asset/help/flags/cn.svg" width="20" height="15" alt=""> 简体中文</a>
</p>

<div align="center">

<img src="../web/asset/help/branding/logo_nexustools_github.webp" width="250" alt="NexusTools-Logo">

# NexusTools

**Audio- und Videobearbeitung, Stimmumwandlung und Sprecherdiarisierung für ComfyUI**

Audio und Video laden, abspielen, mischen und speichern, Stimmen verändern, Videoabschnitte mit MiniMax H3 neu generieren<br>
und Aufnahmen nach Sprechern auf einzelne Spuren aufteilen. 23 Nodes (V3-Node-API) mit integrierter Hilfe in acht Sprachen.

<p>
<a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-0098FD?style=flat-square" alt="Lizenz: MIT"></a>
<a href="#changelog"><img src="https://img.shields.io/badge/version-0.1.0-0098FD?style=flat-square" alt="Version 0.1.0"></a>
<a href="https://github.com/NexusFred/ComfyUI-NexusTools"><img src="https://img.shields.io/badge/GitHub-ComfyUI--NexusTools-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub-Repository"></a>
<a href="https://registry.comfy.org/publishers/nexusfred"><img src="https://img.shields.io/badge/Comfy%20Registry-nexusfred-0098FD?style=flat-square" alt="Herausgeber in der Comfy Registry: nexusfred"></a>
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ"><img src="https://img.shields.io/badge/YouTube-NexusTools-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube-Kanal"></a>
</p>

<p>
<a href="#all-nodes-at-a-glance">🧩 Nodes</a> &nbsp;·&nbsp;
<a href="#installation">📥 Installation</a> &nbsp;·&nbsp;
<a href="#nexustools-setup-and-model-manager-windows">🛠️ Setup und Modelle</a> &nbsp;·&nbsp;
<a href="#comfyui-settings-nexustools">⚙️ Einstellungen</a><br>
<a href="#models">📦 Modelle</a> &nbsp;·&nbsp;
<a href="#example-workflows">🔀 Workflows</a> &nbsp;·&nbsp;
<a href="#nexustools-help">📚 Hilfe</a> &nbsp;·&nbsp;
<a href="https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ">📺 YouTube</a> &nbsp;·&nbsp;
<a href="#changelog">📋 Änderungsprotokoll</a>
</p>

</div>

---

## Über NexusTools

Mit NexusTools lassen sich Audio und Video direkt in ComfyUI-Workflows interaktiv bearbeiten.

NexusTools richtet sich an Anwender, die KI-generierte Inhalte erstellen, Videos produzieren oder Audio nachbearbeiten. Das Paket vereint Medienbearbeitung, Sprecherdiarisierung, Stimmumwandlung, Mehrspurmischung, Audioeffekte und die gezielte Neugenerierung einzelner Videoabschnitte in einer einzigen ComfyUI-Erweiterung.

Die Nodes sind mehr als reine Verarbeitungsblöcke: Interaktive Wellenformen, bearbeitbare Zeitleisten, Vorschaufunktionen und eigene Einstellmöglichkeiten geben Ihnen mehr Kontrolle über Ihre Medien, ohne dass Sie ComfyUI verlassen müssen.

NexusTools basiert auf der V3-Node-API von ComfyUI, arbeitet lokal und bietet eine integrierte Dokumentation mit Suchfunktion in acht Sprachen. Die Modelle installieren Sie selbst – manuell oder unter Windows mit dem optionalen Setup & Model Manager. Damit behalten Sie die Kontrolle über Ihre Umgebung.

---

## <a id="all-nodes-at-a-glance"></a>🧩 Alle Nodes auf einen Blick

Die 23 Nodes verteilen sich auf vier Kategorien der Node-Bibliothek. Ein Klick auf einen Screenshot zeigt ihn in Originalgröße; ein Klick auf den Namen öffnet die zugehörige Hilfeseite. Die vollständige Dokumentation steht auch direkt in ComfyUI über die [NexusTools-Hilfe](#nexustools-help) zur Verfügung.

### Audio

| Screenshot | Node | Funktion |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_audio_01_mode_standard.webp" width="200" alt="Load Audio"></a> | [**Load Audio**](../web/docs/nodes/NexusTools_LoadAudio/de_DE.md) | Laden Sie eine Audiodatei oder das AUDIO-Signal eines anderen Nodes, betrachten Sie die Wellenform und hören Sie das Ergebnis ab. Mit Regionen (FULL, TRIM oder MERGE) bestimmen Sie, welche Abschnitte erhalten bleiben. Das Audiosignal wird dabei weder verändert noch neu abgetastet. |
| <a href="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_preview-audio_01_main.webp" width="200" alt="Preview Audio"></a> | [**Preview Audio**](../web/docs/nodes/NexusTools_PreviewAudio/de_DE.md) | Hören Sie das Audiosignal an einer beliebigen Stelle des Workflows ab und sehen Sie Wellenform und Dauer, ohne eine Datei speichern zu müssen. Grenzen Sie Abschnitte mit Regionen ein oder halten Sie den Workflow zur Kontrolle des Ergebnisses an. |
| <a href="../web/asset/help/nodes/nexustools_save_audio_01_main.webp"><img src="../web/asset/help/nodes/nexustools_save_audio_01_main.webp" width="200" alt="Save Audio"></a> | [**Save Audio**](../web/docs/nodes/NexusTools_SaveAudio/de_DE.md) | Exportieren Sie Mono- oder Stereo-Audio als WAV, FLAC, MP3 oder Opus, vollständig oder auf die definierten Regionen beschränkt. Jeder Export erhält eine neue Nummer; vorhandene Dateien werden nie überschrieben. |
| <a href="../web/asset/help/nodes/nexustools_mixer_01_main.webp"><img src="../web/asset/help/nodes/nexustools_mixer_01_main.webp" width="200" alt="Mixer"></a> | [**Mixer**](../web/docs/nodes/NexusTools_Mixer/de_DE.md) | Mischen Sie bis zu zehn Spuren zu einem Stereosignal, wie an einem Mischpult: Pegel, Panorama, Mute und Solo, Regionen, grafischer Equalizer, Effektketten, Presets, Pegelanzeigen und Pause. Hören Sie den Mix bereits vor der Workflow-Ausführung live ab. |
| <a href="../web/asset/help/nodes/nexustools_load_preset_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_preset_01_main.webp" width="200" alt="Load &amp; Save Preset"></a> | [**Load & Save Preset**](../web/docs/nodes/NexusTools_LoadPreset/de_DE.md) | Importieren Sie ein Preset aus einem JSON-Text in den Mixer oder Voice Changer oder speichern Sie deren aktuelle Einstellungen als Preset-Datei. |
| <a href="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_fx_loader_01_main.webp" width="200" alt="FX Loader"></a> | [**FX Loader**](../web/docs/nodes/NexusTools_FxLoader/de_DE.md) | Erstellen Sie eine Audioeffektkette (Kompressor, Limiter, De-plosive usw.) für eine Spur oder den Master des Mixers oder für einen Abschnitt des Voice Changers. |
| <a href="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp"><img src="../web/asset/help/nodes/nexustools_vu-meter_01_main.webp" width="200" alt="VU Meter"></a> | [**VU Meter**](../web/docs/nodes/NexusTools_VUMeter/de_DE.md) | Kontrollieren Sie während der Wiedergabe den Pegel einer Mixer-Spur, eines Voice-Changer-Abschnitts oder eines Masters auf einem klassischen analogen VU-Meter. |
| <a href="../web/asset/help/nodes/voice_changer_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_01_main.webp" width="200" alt="Voice Changer"></a> | [**Voice Changer**](../web/docs/nodes/NexusTools_VoiceChanger/de_DE.md) | Übertragen Sie die Klangfarbe einer Stimme auf eine andere. Dabei sollen der gesprochene Text, das Timing und die Pausen des Originals erhalten bleiben. Die Verarbeitung erfolgt lokal mit Fun-CosyVoice3; die Qualität hängt von den Aufnahmen ab. |
| <a href="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp"><img src="../web/asset/help/nodes/voice_changer_model_loader_01_main.webp" width="200" alt="Voice Changer Model Loader"></a> | [**Voice Changer Model Loader**](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/de_DE.md) | Laden Sie Fun-CosyVoice3-0.5B-2512 für den Voice Changer. Die Größe und SHA-256-Prüfsumme aller fünf Dateien werden vor der Verwendung geprüft. Kann das Modell nicht geladen werden, zeigt der Node den Grund an. |

### Video

| Screenshot | Node | Funktion |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_video_01_standard.webp"><img src="../web/asset/help/nodes/nexustools_load_video_01_standard.webp" width="200" alt="Load Video"></a> | [**Load Video**](../web/docs/nodes/NexusTools_LoadVideo/de_DE.md) | Laden Sie ein Video, spielen Sie es im Node ab und geben Sie Bild (VIDEO) und Ton (AUDIO) an den Workflow weiter. Ändern Sie Bildrate, Dauer und Abmessungen, spiegeln Sie das Bild und markieren Sie die Abschnitte, die erhalten bleiben oder neu generiert werden sollen. |
| <a href="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_save_video_01_main_standard.webp" width="200" alt="Save Video"></a> | [**Save Video**](../web/docs/nodes/NexusTools_SaveVideo/de_DE.md) | Exportieren Sie Einzelbilder oder ein VIDEO mit Ton als MP4 oder MKV (H.264 / H.265), mit Wiedergabe im Node. Beschränken Sie den Export auf ausgewählte Regionen oder halten Sie den Workflow vor dem Speichern zur Kontrolle an. |
| <a href="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_frame_extractor_01_main.webp" width="200" alt="Video Frame Extractor"></a> | [**Video Frame Extractor**](../web/docs/nodes/NexusTools_VideoFrameExtractor/de_DE.md) | Exportieren Sie Einzelbilder des Originalvideos in voller Qualität als PNG: das erste oder letzte Bild, das Bild an der Abspielposition, einen Bereich oder alle Bilder, aus dem gesamten Video oder aus Regionen. Extract startet den Export sofort, ohne Workflow-Ausführung. |
| <a href="../web/asset/help/nodes/nexustools_video_compare_01_main.webp"><img src="../web/asset/help/nodes/nexustools_video_compare_01_main.webp" width="200" alt="Video Compare"></a> | [**Video Compare**](../web/docs/nodes/NexusTools_VideoCompare/de_DE.md) | Vergleichen Sie zwei Videos in einem synchronisierten Player, etwa zwei Renderings, Einstellungen oder Takes. Geben Sie anschließend das gewählte Video vollständig weiter. |
| <a href="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp"><img src="../web/asset/help/nodes/nexustools_regions_generator_01_main_standard.webp" width="200" alt="Regions Generator"></a> | [**Regions Generator**](../web/docs/nodes/NexusTools_RegionsGenerator/de_DE.md) (Beta) | Lassen Sie MiniMax H3 Bild und Ton ausgewählter Videoabschnitte neu generieren. Die ursprüngliche Dauer kann beibehalten oder durch einen längeren Abschnitt ersetzt werden, auch über das Ende des Videos hinaus. |
| <a href="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp"><img src="../web/asset/help/nodes/nexustools_h3_region_conditioning_01_main.webp" width="200" alt="H3 Region Conditioning"></a> | [**H3 Region Conditioning**](../web/docs/nodes/NexusTools_H3RegionReferences/de_DE.md) | Bereiten Sie für jede mit Regions Generator definierte Region das Conditioning und den leeren Latent für MiniMax H3 vor, ohne Referenzdaten oder Größen von Hand verbinden bzw. einstellen zu müssen. |
| <a href="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp"><img src="../web/asset/help/nodes/nexustools_regions_assembler_01_main.webp" width="200" alt="Regions Assembler"></a> | [**Regions Assembler**](../web/docs/nodes/NexusTools_RegionsAssembler/de_DE.md) | Setzen Sie die generierten Clips mitsamt Bild und Ton genau an der Position ihrer jeweiligen Region wieder in das Video ein. Bereits erstellte Clips werden wiederverwendet, statt erneut generiert zu werden. |

### Diarisierung

| Screenshot | Node | Funktion |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp"><img src="../web/asset/help/nodes/nexustools_load_separation_model_01_main.webp" width="200" alt="Load Separation Model"></a> | [**Load Separation Model**](../web/docs/nodes/NexusTools_LoadSeparationModel/de_DE.md) | Laden Sie Mel-Band RoFormer, das Modell, mit dem Speaker Diarization im ersten Schritt die Stimmen von Musik und anderen Geräuschen trennt. |
| <a href="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp"><img src="../web/asset/help/nodes/nexustools_diarization_models_loader_01_main.webp" width="200" alt="Diarization Models Loader"></a> | [**Diarization Models Loader**](../web/docs/nodes/NexusTools_DiarizationModelsLoader/de_DE.md) | Erkennen Sie auf einen Blick, welche der vier unterstützten Diarisierungsmodelle installiert sind, und aktivieren Sie eines oder keines. Fehlende Modelle führen nicht zu einem Fehler; der Node zeigt den jeweiligen Status an. |
| <a href="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp"><img src="../web/asset/help/nodes/nexustools_speaker_diarization_01_main.webp" width="200" alt="Speaker Diarization"></a> | [**Speaker Diarization**](../web/docs/nodes/NexusTools_SpeakerDiarization/de_DE.md) | Teilen Sie eine Aufnahme auf bis zu vier Einzelspuren nach Sprechern auf, zusätzlich zu `vocals` und `non_vocals`. Bearbeiten Sie das Ergebnis an einer interaktiven Wellenform oder wählen Sie die Abschnitte mit Manual Selection selbst aus, ohne Diarisierungsmodell. Pause, Continue und Regenerate sind integriert. |

### Werkzeuge

| Screenshot | Node | Funktion |
| :---: | --- | --- |
| <a href="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_start_seconds_01_mode_buttons.webp" width="200" alt="Start Seconds"></a> | [**Start Seconds**](../web/docs/nodes/NexusTools_StartSeconds/de_DE.md) | Legen Sie über Schaltflächen, Schieberegler oder Zahlenfeld eine Startposition in Sekunden für Load Audio, Load Video oder einen beliebigen FLOAT-Eingang fest. |
| <a href="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp"><img src="../web/asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp" width="200" alt="Duration Seconds"></a> | [**Duration Seconds**](../web/docs/nodes/NexusTools_DurationSeconds/de_DE.md) | Bestimmen Sie auf dieselbe Weise die Dauer in Sekunden, die Load Audio oder Load Video übernehmen soll. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_01_main.webp" width="200" alt="Is Group Active"></a> | [**Is Group Active**](../web/docs/nodes/NexusTools_IsGroupActive/de_DE.md) | Gibt je nach Aktivierungszustand der gewählten Gruppen TRUE oder FALSE aus. So kann ein Teil des Workflows an eine Gruppe gekoppelt werden. |
| <a href="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp"><img src="../web/asset/help/nodes/nexustools_is_group_active_switch_01.webp" width="200" alt="Is Active Group Switch"></a> | [**Is Active Group Switch**](../web/docs/nodes/NexusTools_IsActiveGroupSwitch/de_DE.md) | Gibt `input_A` weiter, wenn die ausgewählten Gruppen aktiv sind, andernfalls `input_B`. Wechseln Sie so zwischen zwei Bildern, Modellen oder Texten, indem Sie eine Gruppe ein- oder ausschalten. |

Ebenfalls unter Werkzeuge: [**Clear Results**](#clear-results), ein Hilfsmittel mit einer einzigen Schaltfläche, das nie mit dem
Workflow ausgeführt wird (siehe unten).

### <a id="clear-results"></a>Clear Results

**Clear Results - NexusTools** (in der Node-Bibliothek unter *NexusTools > Utils*) ist ein Hilfswerkzeug, kein Verarbeitungsnode. Es hat weder Ein- noch Ausgänge und wird nie zusammen mit dem Workflow ausgeführt; deshalb zählt es nicht zu den 23 Nodes. Platzieren Sie es beliebig im Workflow und klicken Sie auf **CLEAR ALL RESULTS**, um die angezeigten Ergebnisse aller NexusTools-Nodes des aktuellen Workflows einschließlich seiner Subgraphen zu löschen. Beim nächsten Run werden Diarisierung, Stimmumwandlung oder Mischung neu berechnet. So beginnen Sie von vorn, ohne Einstellungen ändern zu müssen.

Verbindungen, Widget-Werte, Quellen, Regionen, Bearbeitungen, Presets, Node-Einstellungen, geladene Modelle und gespeicherte Dateien bleiben erhalten. Es wird kein neuer Run in die Warteschlange gestellt; starten Sie den Workflow selbst. Das Löschen wird abgelehnt, solange ein Workflow läuft oder in der Warteschlange steht oder derselbe Workflow in einem anderen Tab geöffnet ist. Einzelheiten: [Clear Results](../web/docs/nodes/NexusTools_ClearResults/de_DE.md).

---

## <a id="installation"></a>📥 Installation

NexusTools-Nodes **laden und installieren niemals selbstständig Modelle oder Pakete**. Installieren Sie zunächst NexusTools und die Python-Abhängigkeiten wie unten beschrieben. Anschließend installieren Sie die Modelle entweder manuell (siehe [Modelle](#models)) oder unter Windows mit dem optionalen [NexusTools Setup & Model Manager](#nexustools-setup-and-model-manager-windows).

### ComfyUI Manager / Comfy Registry (empfohlen)

Suchen Sie im **ComfyUI Manager** nach **NexusTools** (Registry-ID `comfyui-nexustools`, Publisher `nexusfred`), installieren Sie die Erweiterung und starten Sie ComfyUI neu. Alternativ über Comfy CLI: `comfy node install comfyui-nexustools`. Prüfen Sie danach [torchaudio](#torchaudio-required) und für die Diarisierungsmodelle A und D sowie den Voice Changer auch [ONNX Runtime](#onnx-runtime-optional). Beide Pakete sind nicht in `requirements.txt` enthalten.

### <a id="manual-installation"></a>Manuelle Installation

1. Klonen Sie das Repository nach `ComfyUI/custom_nodes/`:

   ```
   cd ComfyUI/custom_nodes
   git clone https://github.com/NexusFred/ComfyUI-NexusTools
   ```

2. **Installieren Sie die Python-Abhängigkeiten (erforderlich).**

   > **Beim Kopieren oder Klonen des NexusTools-Ordners werden die Python-Abhängigkeiten nicht installiert.** Führen Sie einmal den zu Ihrer ComfyUI-Installation passenden Befehl aus, und zwar mit dem Python-Interpreter von ComfyUI, nicht mit einem anderen Python auf Ihrem System.

   **Standardinstallation von ComfyUI.** Im Stammverzeichnis von ComfyUI, mit aktiver Python-Umgebung von ComfyUI
   (aktivieren Sie zuerst deren venv- oder conda-Umgebung):

   ```
   python -m pip install -r custom_nodes/ComfyUI-NexusTools/requirements.txt
   ```

   **Portable Windows-Installation.** Im Verzeichnis, das `python_embeded` und `ComfyUI` enthält:

   ```
   python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-NexusTools\requirements.txt
   ```

   `requirements.txt` installiert `sherpa-onnx==1.13.8`, `librosa` und `rotary-embedding-torch`. Es installiert oder ändert nie `torch`.

3. **Starten Sie ComfyUI neu**, nachdem Sie die Abhängigkeiten installiert haben. Die Nodes finden Sie in der Node-Bibliothek unter **NexusTools**.

NexusTools verwendet die V3-Node-API (`comfy_api.latest`) und setzt daher eine aktuelle ComfyUI-Version voraus.

### <a id="nexustools-setup-and-model-manager-windows"></a>🛠️ NexusTools Setup and Model Manager (Windows)

Dieses optionale Windows-Programm installiert, prüft und entfernt NexusTools-Modelle, diagnostiziert und repariert ONNX Runtime für NVIDIA-GPUs und ermöglicht die Wiederherstellung aus Sicherungen. Änderungen erfolgen nur nach Ihrer Zustimmung. Alle Schritte lassen sich auch manuell durchführen, wie in dieser README beschrieben.

<a href="../web/asset/help/nexustools_setup_main.webp"><img src="../web/asset/help/nexustools_setup_main.webp" width="100%" alt="NexusTools Setup &amp; Model Manager: der Bereich Overview"></a>

<p align="center"><sub>Illustration der Oberfläche mit Beispielwerten. Overview zeigt den Zustand Ihrer eigenen Installation.</sub></p>

**Bevor Sie beginnen:** NexusTools und seine Python-Abhängigkeiten müssen bereits installiert sein ([Manuelle Installation](#manual-installation),
Schritt 2, oder ComfyUI Manager). Das Setup installiert weder `requirements.txt` noch `torch` oder `torchaudio`.

**Starten:** Schließen Sie ComfyUI und doppelklicken Sie dann auf

```
ComfyUI\custom_nodes\ComfyUI-NexusTools\NexusTools-Setup\NexusTools-Setup.bat
```

Führen Sie die Datei direkt an ihrem Speicherort aus. Sie müssen nichts kopieren oder installieren. Unabhängig vom aktuellen Arbeitsverzeichnis bearbeitet das Programm ausschließlich die ComfyUI-Installation, in der es liegt: die portable Windows-Version (`python_embeded` neben dem Ordner `ComfyUI`) oder eine Standardinstallation (`ComfyUI\venv` oder `ComfyUI\.venv`). Es benötigt keine Administratorrechte und ändert keine Systemeinstellungen. Findet es keine oder mehrere Python-Umgebungen, meldet es den Grund und trifft keine willkürliche Auswahl.

Die Oberfläche umfasst fünf Bereiche:

| Bereich | Was er zeigt und tut |
| --- | --- |
| **Overview** | Beim Öffnen ermittelter Installationsstatus (nur lesender Zugriff): ComfyUI und Python, GPU und Treiber, PyTorch / CUDA, ONNX Runtime, Modelle, Modellordner und Sicherungen. |
| **Models** | Modellgruppen (Mel-Band RoFormer, Diarisierungsmodelle A, B / D, C und Fun-CosyVoice3) mit Status *Installed*, *Missing* oder *Incomplete*, Speicherort und Größe. Wählen Sie Gruppen aus und klicken Sie auf **Install selected** oder **Remove selected**. |
| **ONNX Runtime** | Prüft anhand eines kleinen integrierten Modells, ob ONNX Runtime tatsächlich auf Ihrer NVIDIA-GPU ausgeführt wird. Zeigt die installierten Paketvarianten an und bietet bei Bedarf eine Reparatur an. |
| **Paths** | Die von ComfyUI für `audio_separation`, `diarization` und `cosyvoice` verwendeten Modellordner in ihrer Suchreihenfolge sowie `extra_model_paths.yaml`. |
| **Backups** | Die vor jeder ONNX-Runtime-Reparatur erstellten Sicherungen. Mit **Restore…** lässt sich eine gültige Sicherung wiederherstellen. |

Mit **Show log** öffnen Sie das vollständige Protokoll aller Prüfungen und Änderungen. **Copy all** kopiert es in die Zwischenablage.

**Modelle installieren.** Jede Datei wird von ihrer Quelle heruntergeladen (siehe die Links unter [Modelle](#models)), zunächst unter dem Namen `<name>.part`. Vor dem endgültigen Umbenennen werden die exakte Größe und, sofern veröffentlicht, die SHA-256-Prüfsumme geprüft. Bei **Cancel** bleibt die `.part`-Datei erhalten; der nächste Installationsversuch setzt den Download fort. Gültige Dateien werden nicht erneut heruntergeladen, ungültige Dateien nicht überschrieben und vorhandene Modelle nicht verschoben. B und D verwenden dieselben beiden Dateien und bilden deshalb eine einzige Downloadgruppe.

**Externe Modellordner (`extra_model_paths.yaml`).**

- Ohne `extra_model_paths.yaml` beginnt die Installation direkt in `ComfyUI\models\…`, ohne Rückfrage und ohne eine YAML-Datei anzulegen.
- Ist die Datei vorhanden, zeigt ein Dialog die genauen Zielordner für **Install in the external models directory** (`base_path` der Datei oder bereits eingetragene Modellordner) und **Install in the default ComfyUI models directory**. Mehrere externe Ziele werden einzeln angeboten. Nicht nutzbare Ziele sind ausgegraut und mit einer Begründung versehen. Eine unlesbare YAML-Datei stoppt die Installation mit einer Fehlermeldung. Die Modelle werden niemals stillschweigend an einem anderen Ort installiert.
- Bei Wahl eines externen Ziels werden fehlende Einträge für die benötigten Modelltypen (`audio_separation`, `diarization`, `cosyvoice`) im Abschnitt `nexustools` ergänzt. Die Zeilen werden vor der Bestätigung angezeigt. Vorhandene Zuordnungen werden weiterverwendet; es entstehen keine Duplikate, Ihre eigenen Abschnitte bleiben unverändert. Die ursprüngliche Datei wird gesichert; Kommentare, Formatierung und Zeilenenden bleiben erhalten. Die neue Datei wird geprüft, bevor sie die alte ersetzt. Starten Sie ComfyUI anschließend neu, da die Datei nur beim Start eingelesen wird.

**Modelle entfernen.** Der Bestätigungsdialog listet alle betroffenen Dateien und deren Größen auf und zeigt, was mit den externen Ordnern geschieht. Ein danach leerer Ordner wird mitsamt seinem Eintrag in `extra_model_paths.yaml` entfernt, ebenso der Abschnitt `nexustools`, wenn er leer ist. Enthält der Ordner weitere Dateien oder NexusTools-Modelle, bleiben sowohl der Ordner als auch sein Eintrag bestehen. Der Basisordner, Verknüpfungen und in Ihren eigenen Abschnitten registrierte Ordner werden nie entfernt. Die Dateien werden endgültig gelöscht, nicht in den Papierkorb verschoben.

**ONNX Runtime reparieren.** Bei einem festgestellten Problem (fehlendes ONNX Runtime, CPU-, OpenVINO- oder DirectML-Variante, sich gegenseitig überschreibende Varianten oder unpassende CUDA-Version) erläutert **Repair ONNX Runtime** die Ursache. Bei geschlossenem ComfyUI sichert das Programm alle ONNX-Runtime-Dateien mit SHA-256-Prüfung, deinstalliert sämtliche Varianten, installiert die zur CUDA-Version von PyTorch passende Variante `onnxruntime-gpu` mit `--no-deps` (siehe [die Tabelle](#onnx-runtime-on-nvidia-gpus)) und wiederholt den GPU-Test. Schlägt die Installation oder der Test fehl, wird der vorherige Zustand automatisch wiederhergestellt. Während der Änderungen an der Python-Umgebung lässt sich der Vorgang weder abbrechen noch das Fenster schließen. Der Download von PyPI umfasst etwa 160–230 MB.

**Sicherungen.** Für jede Reparatur wird ein eigener Ordner unter `backup\NexusTools\onnxruntime\` angelegt (neben `python_embeded` bei einer portablen Installation oder im Ordner `ComfyUI` bei einer Standardinstallation), mit `ROLLBACK.bat` und `manifest.json`. **Restore…** unter **Backups** stellt die gesicherten Dateien wieder her und prüft jede einzeln. Eine Wiederherstellung wird abgelehnt, wenn ONNX Runtime seit der Reparatur geändert oder der Sicherungsordner verschoben bzw. kopiert wurde. Sicherungen von `extra_model_paths.yaml` liegen unter `backup\NexusTools\configuration\`. Keine Sicherung wird automatisch gelöscht; entfernen Sie nicht mehr benötigte Sicherungen selbst.

**Schutz über ComfyUI-Manager (optional).** Nach erfolgreicher Reparatur kann das Setup `onnxruntime`, `onnxruntime-openvino` und `onnxruntime-directml` in die Sperrliste `pip_blacklist.list` von ComfyUI-Manager eintragen. Das verhindert, dass der Manager diese Varianten zusammen mit einem anderen Custom Node erneut installiert. Dabei gelten folgende Einschränkungen:

- Nur Installationen über ComfyUI-Manager (Oberfläche oder `cm-cli`) berücksichtigen diese Datei. Manuelle `pip`- oder `uv`-Befehle, `install.py`-Skripte von Custom Nodes und andere Installationsprogramme ignorieren sie.
- Die Kopie im Python-Paketordner (`comfyui_manager`) wird bei einer Aktualisierung oder Neuinstallation des Managers gelöscht. Öffnen Sie das Setup erneut, um den Schutz zu prüfen.
- Nodes, die eine OpenVINO- oder DirectML-Beschleunigung benötigen, laufen dann auf der CPU.
- Um den Schutz aufzuheben, entfernen Sie die betreffenden Zeilen.

**Grenzen.**

- Unterstützt werden Windows 10 (ab Version 1803) und Windows 11, portable oder Standardinstallation. Für ComfyUI Desktop, Linux und macOS ist die manuelle Modellinstallation vorgesehen.
- Über die ComfyUI-Startargumente `--extra-model-paths-config` und `--base-directory` angegebene Modellordner werden nicht erkannt.
- Für das Segmentierungsmodell `model.onnx` der Modelle B und D ist keine Prüfsumme veröffentlicht, daher findet keine Prüfsummenprüfung statt. Das Wheel `onnxruntime-gpu` ist nicht durch einen festen Hash abgesichert; pip vertraut seinem Paketindex.
- Die Prüfung laufender ComfyUI-Instanzen erkennt keine Prozesse anderer Windows-Benutzer oder mit Administratorrechten gestartete Instanzen. Schließen Sie diese selbst.
- Wenn eine Gruppenrichtlinie die PowerShell-Ausführungsrichtlinie erzwingt, kann das Fenster nicht geöffnet werden.

Die einzelnen Schritte im Detail: [Modell-Downloads und Installation](../web/docs/models/downloads/de_DE.md).

### <a id="torchaudio-required"></a>torchaudio (erforderlich)

NexusTools benötigt **`torchaudio` in einer Version für dasselbe `torch`-Release und denselben Beschleuniger (CUDA, ROCm, XPU, CPU)**. Offizielle ComfyUI-Installationen (portable Windows-Version, ComfyUI Desktop und die Befehle in der ComfyUI-README) enthalten es bereits. In aktuellen ComfyUI-Versionen steht es jedoch nicht mehr in der eigenen `requirements.txt`. In manuell eingerichteten Umgebungen kann es daher fehlen; ComfyUI meldet dann `No module named 'torchaudio'` und es werden keine NexusTools-Nodes angezeigt.

Prüfen Sie es mit dem Python von ComfyUI:

```
python -c "import torch, torchaudio; print(torch.__version__, torchaudio.__version__)"
```

Fehlt `torchaudio`, installieren Sie **ausschließlich** `torchaudio` in der zu `torch` passenden Version, aus demselben PyTorch-Paketindex wie `torch`. Mit `--no-deps` verhindern Sie, dass pip `torch` verändert. Beispiel für `torch 2.11.0+cu130`:

```
python -m pip install --no-deps torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130
```

Ersetzen Sie `2.11.0` durch die Version von `torch` (ohne den Zusatz `+...`) und `cu130` durch die Kennung Ihres Beschleunigers (`cu128`, `rocm7.2`, `xpu`, `cpu`, …; siehe die ComfyUI-README für Ihre GPU). Führen Sie **keinen** einfachen Befehl `pip install torchaudio` aus: Er kann Ihre GPU-Version von `torch` ersetzen. Aus diesem Grund steht `torchaudio` bewusst nicht in der `requirements.txt` von NexusTools.

### <a id="onnx-runtime-optional"></a>ONNX Runtime (optional)

Die Diarisierungsmodelle **A** (SortFormer v2.1) und **D** (ERes2Net Fixed Centroids) sowie der **Voice Changer** benötigen das Python-Paket `onnxruntime`, und zwar **genau eine** zu Ihrem System passende Variante (`onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino`, …). Diese Varianten schließen sich gegenseitig aus; pip erkennt nicht, ob bereits eine davon vorhanden ist. Deshalb ist ONNX Runtime bewusst **nicht** in `requirements.txt` aufgeführt. Installieren Sie die benötigte Variante selbst. Ohne sie wird NexusTools weiterhin geladen; der Diarization Models Loader meldet *Runtime dependency missing* und der Voice Changer Model Loader nennt das fehlende Paket.

| Funktion | Python-Pakete |
| --- | --- |
| Jeder Node | `torch`, `torchaudio` (siehe oben) |
| Load Separation Model (Mel-Band RoFormer) | `librosa`, `rotary-embedding-torch` (in `requirements.txt`) |
| Diarisierungsmodell A | `onnxruntime`; `onnxruntime-gpu`, um eine NVIDIA-GPU zu nutzen, siehe [unten](#onnx-runtime-on-nvidia-gpus) |
| Diarisierungsmodell B | `sherpa-onnx==1.13.8` (in `requirements.txt`) |
| Diarisierungsmodell C | nichts weiter |
| Diarisierungsmodell D | `sherpa-onnx==1.13.8` und `onnxruntime` |
| Voice Changer | `onnxruntime` (für zwei kleine Teile seines Modells) |

Fehlt `librosa` oder `rotary-embedding-torch`, lädt die Erweiterung trotzdem, und Load Separation Model meldet das fehlende Paket, wenn
es ausgeführt wird.

### <a id="onnx-runtime-on-nvidia-gpus"></a>ONNX Runtime auf NVIDIA-GPUs

SortFormer (Modell A) kann nur auf der GPU laufen, wenn `onnxruntime-gpu` für dieselbe CUDA-Hauptversion wie PyTorch gebaut und als **einzige** Variante installiert ist. `onnxruntime`, `onnxruntime-gpu`, `onnxruntime-openvino` und `onnxruntime-directml` verwenden denselben Ordner. Eine zweite Installation überschreibt Dateien der ersten, meist mit der CPU-Variante. Andere Custom Nodes können `onnxruntime` oder `onnxruntime-openvino` in ihrer `requirements.txt` aufführen; bei ihrer Installation oder Aktualisierung kann der Konflikt erneut auftreten.

| PyTorch | onnxruntime-gpu | Status |
| --- | --- | --- |
| CUDA 13 (`cu130`) | `1.32.0` | getestet |
| CUDA 12 (`cu126`, `cu128`, ...) | `1.26.0` (CUDA 12.8, der letzte CUDA-12-Build) | noch nicht auf einem CUDA-12-Rechner getestet |
| AMD, Intel, Apple oder CPU | Build unverändert lassen | SortFormer läuft auf der CPU |

Welches Gerät SortFormer verwendet hat, erfahren Sie in den `notes` des `segments_info`-Ausgangs von Speaker Diarization. Der erste Eintrag lautet `sortformer_v2_1 ran on CUDA` oder `... on CPU`. Wurde eine vorhandene NVIDIA-GPU nicht genutzt, folgt eine Warnung mit der Ursache. Dieselbe Warnung erscheint beim Laden des Modells einmal in der ComfyUI-Konsole. Bei jedem SortFormer-Lauf wird zudem eine Zeile ausgegeben, z. B. `[INFO] [NexusTools] SortFormer v2.1: CUDA | ONNX Runtime 1.32.0`. `CUDA` bezeichnet das Hauptgerät der ONNX-Runtime-Sitzung, nicht zwangsläufig das Gerät für jede einzelne Operation. Kleinere Operationen an Tensorformen verbleiben in ONNX Runtime bewusst auf der CPU.

Unter Windows übernimmt der Bereich **ONNX Runtime** des [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) diese Prüfungen und bietet eine Reparatur mit Sicherung und Wiederherstellung an. Er installiert ausschließlich `onnxruntime-gpu` und kann die anderen Varianten in `pip_blacklist.list` von ComfyUI-Manager eintragen. Diese Liste gilt nur für Installationen über den Manager.

### Bekanntes Problem: „Windows fatal exception: access violation“ beim Laden des ersten Modells (DynamicVRAM)

Bei manchen Starts unter Windows stürzt ComfyUI beim ersten Laden eines Modells auf die GPU mit `Windows fatal exception: access violation` ab. In Verbindung mit NexusTools tritt dies häufig beim Laden von Mel-Band RoFormer durch Speaker Diarization auf („Requested to load MelBandRoformer“), weil dies oft der erste GPU-Ladevorgang der Sitzung ist.

Die Ursache liegt nicht in NexusTools, sondern in comfy-aimdo, der Bibliothek hinter ComfyUIs DynamicVRAM. Bei manchen Starts werden deren CUDA-Hooks unter Windows fehlerhaft initialisiert ([comfy-aimdo #75](https://github.com/Comfy-Org/comfy-aimdo/issues/75); vorgeschlagener Fix in [#143](https://github.com/Comfy-Org/comfy-aimdo/pull/143)). Der Fehler kann bei beliebigen Modellen auftreten, nicht nur bei NexusTools, und ist nicht bei jedem Start reproduzierbar. Bis eine comfy-aimdo-Version mit dem Fix verfügbar ist:

- Ein Neustart des Computers kann ihn vermeiden, weil das Problem davon abhängt, wie der Speicher beim Start von ComfyUI angeordnet ist.
- Tritt er immer wieder auf, starten Sie ComfyUI mit `--disable-dynamic-vram`. NexusTools funktioniert mit und ohne DynamicVRAM gleich.
- Aktualisieren Sie ComfyUI, sobald eine Version mit der Korrektur von comfy-aimdo verfügbar ist.

---

## Pin / Unpin

NexusTools erweitert die Auswahlleiste von ComfyUI (die kleine Werkzeugleiste oberhalb der Auswahl) um **Pin** / **Unpin**, damit Sie ausgewählte Nodes und Gruppen mit einem Klick fixieren oder freigeben können. Besonders bei Gruppen spart dies mehrere Schritte: Normalerweise sind Rechtsklick, **Edit Group** und **Pin** nötig. In neueren ComfyUI-Versionen mit Nodes 2.0 fehlt Pin sogar im Kontextmenü von Gruppen.

| Pin (nichts Ausgewähltes ist angeheftet) | Unpin (alles Ausgewählte ist angeheftet) |
| :---: | :---: |
| <img src="../web/asset/help/nodes/nexustools_pin_01_main.webp" width="199" alt="Die Auswahl-Werkzeugleiste mit der Schaltfläche Pin, der zweiten von rechts"> | <img src="../web/asset/help/nodes/nexustools_unpin_01_main.webp" width="199" alt="Die Auswahl-Werkzeugleiste mit der Schaltfläche Unpin, der zweiten von rechts"> |

- Der Button ruft ComfyUIs eigenen Befehl **Pin/Unpin Selected Items** auf. Die Fixierung wird wie gewohnt im Workflow gespeichert und gilt für alle Nodes und Gruppen, nicht nur für NexusTools.
- Fixierte Gruppen lassen sich weder verschieben noch in der Größe ändern. Fixierte Nodes können nicht verschoben, skaliert oder eingeklappt werden; sie zeigen ein Pin-Symbol, funktionieren unverändert weiter und behalten ihre Position auch beim Verschieben ihrer Gruppe.
- Enthält die Auswahl sowohl fixierte als auch nicht fixierte Elemente, wird keiner der beiden Buttons angezeigt. Reroutes und andere Elemente bleiben unverändert.
- Mit **Disabled** unter *Settings > NexusTools > Canvas > Pin / Unpin* lässt sich der Button ausblenden. Bereits fixierte Elemente bleiben fixiert.

Details: [Pin](../web/docs/guides/pin/de_DE.md) und [Unpin](../web/docs/guides/unpin/de_DE.md).

---

## <a id="comfyui-settings-nexustools"></a>⚙️ ComfyUI-Einstellungen: NexusTools

<a href="../web/asset/help/nexustools_settings_main.webp"><img src="../web/asset/help/nexustools_settings_main.webp" width="260" align="right" alt="Der Abschnitt NexusTools im Fenster Settings von ComfyUI"></a>

Die globalen NexusTools-Einstellungen finden Sie in ComfyUIs **Settings** (Zahnrad unten links) unter **🛠️ NexusTools**. Sie sind Teil Ihres Benutzerprofils, gelten für alle Workflows und werden nicht in einem Workflow gespeichert. Änderungen werden sofort gespeichert und gelten, sofern nicht anders angegeben, unmittelbar. Node-spezifische Einstellungen befinden sich dagegen im **⚙**-Panel des jeweiligen Nodes und werden im Workflow gespeichert. Mit *Save as default* übernehmen Sie diese als Vorgabe für neue Nodes desselben Typs.

**Drag & Drop: Standardaktion für Bilder, Videos und Audiodateien.** Für jeden Dateityp lässt sich festlegen, welcher Node beim Ablegen einer Datei auf einer freien Canvas-Fläche erzeugt wird. Die Voreinstellung *Original behavior* behält das native ComfyUI-Verhalten bei. Verfügbare Optionen in der Reihenfolge der Oberfläche:

| Medium | Node-Paket | Node |
| --- | --- | --- |
| Image | — | *Original behavior* (Standard) |
| | ComfyUI | Load Image |
| | Pixaroma | Load Image |
| | Pixaroma | Load Image Mini |
| | Mpi | Load Image |
| | iTools | Load Image |
| | KJNodes | Load & Resize Image |
| | RMBG | Load Image |
| | RMBG | Load Image Basic |
| | RMBG | Load Image Advanced |
| Video | — | *Original behavior* (Standard) |
| | ComfyUI | Load Video |
| | **NexusTools** | **Load Video** |
| | VHS | Load Video |
| | VHS | Load Video FFmpeg |
| | Mpi | Load Video Upload |
| | Pixaroma | Load Video |
| | Pixaroma | Load Video Frame |
| Audio | — | *Original behavior* (Standard) |
| | ComfyUI | Load Audio |
| | **NexusTools** | **Load Audio** |
| | VHS | Load Audio Upload |
| | Mpi | Load Audio Upload |
| | Pixaroma | Load Audio |

Ist ein Loader ausgewählt, wird für jede abgelegte Datei ein eigener Node erzeugt, selbst wenn die Datei einen Workflow enthält. Halten Sie beim Ablegen **einer einzelnen** Datei <kbd>Ctrl</kbd> gedrückt, um stattdessen den Workflow zu öffnen. Ist der ausgewählte Loader nicht installiert, verwendet ComfyUI seinen eigenen Loader.

**Node-Farben (Appearance).** **NexusTools Node Header Color** (Vorgabe `0098fd`) und **NexusTools Node Body Color** (`1c324d`) bestimmen die Farben aller NexusTools-Nodes; individuell zugewiesene Node-Farben bleiben erhalten. **NexusTools Default Color** (`0098fd`) ist die Akzentfarbe der gemeinsamen Bedienelemente (Buttons und Schieberegler in den Einstellungen sowie **⚙** und **?** in der Auswahlleiste). **Pause Color** und **Pass Color** bestimmen die Farben sämtlicher Pause- und Pass-Bedienelemente. **Reset Colors to Factory Defaults…** setzt ausschließlich diese fünf Farben zurück. Über jedes Farbfeld öffnen Sie den NexusTools-Farbwähler mit Farbton, Helligkeits- und Sättigungsauswahl, HEX-Eingabe, 48 Vorgabefarben und selbst gespeicherten Farben.

Die übrigen Einstellungen:

| Gruppe | Einstellungen |
| --- | --- |
| General | **Default Help Language** (acht Sprachen) |
| Notifications | Wie ein Node, der an seiner **Pause** wartet, Sie darauf hinweist: **Beep** (mit einer Auswahl an Tönen oder Ihrem eigenen) oder **Beep Visual** (eine blinkende oder feste Umrandung oder eine zentrierte Meldung) |
| Load Audio | **Waveform Color** von Load / Preview / Save Audio und der **Default Output Mode** eines neuen Load Audio (Standard oder Advanced) |
| Audio | **Mixer Sample Rate**: 44,1, 48 (Standard) oder 96 kHz |
| Canvas | Schaltfläche **Pin / Unpin**: Enabled (Standard) oder Disabled |
| Video Frame Extractor | **Default Output Directory** (Standard `Output`) |
| Regions Assembler | **Default Cache Retention** eines neuen Nodes (24 h, 48 h, 1 week, 1 month oder Custom-Stunden) |
| Node Defaults | **Export…**, **Import…** und **Reset…** der Standardwerte, mit denen neue Nodes starten |
| Factory Reset | **Reset ALL NexusTools Settings to Factory Defaults…** (Workflows, vorhandene Nodes, Töne und FX-Presets bleiben unverändert) |

Jede Einstellung mit ihren Werten und ihrem Standard: [NexusTools-Einstellungen](../web/docs/guides/settings/de_DE.md).

<br clear="right">

---

## <a id="models"></a>📦 Modelle

Installieren Sie nur die Modelle, die Ihre Nodes tatsächlich benötigen. Laden Sie die Dateien herunter und legen Sie sie genau an den angegebenen Orten ab oder verwenden Sie unter Windows den optionalen [Setup & Model Manager](#nexustools-setup-and-model-manager-windows). Die Nodes laden niemals selbst Modelle herunter. Auch Modellordner, die unter dem entsprechenden Modelltyp in `extra_model_paths.yaml` registriert sind, werden unterstützt. Starten Sie ComfyUI nach Änderungen an dieser Datei neu. Eine ausführliche Anleitung finden Sie unter [Modell-Downloads und Installation](../web/docs/models/downloads/de_DE.md).

### Audiotrennung: Mel-Band RoFormer

Erforderlich für **Speaker Diarization**, über **Load Separation Model**.

| Datei | Größe | Ordner | Download | Dokumentation |
| --- | --- | --- | --- | --- |
| `MelBandRoformer_fp16.safetensors` | 456,5 MB | `ComfyUI/models/audio_separation/` | [Hugging Face (Kijai)](https://huggingface.co/Kijai/MelBandRoFormer_comfy/resolve/main/MelBandRoformer_fp16.safetensors) | [Load Separation Model](../web/docs/nodes/NexusTools_LoadSeparationModel/de_DE.md) |

Eine `.safetensors`-Fassung des Originalmodells ([KimberleyJSN/melbandroformer](https://huggingface.co/KimberleyJSN/melbandroformer), MIT-Lizenz).

### Sprecherdiarisierung: vier Konfigurationen

Die Modelle werden von **Speaker Diarization** über den **Diarization Models Loader** verwendet. Installieren Sie eines oder mehrere und aktivieren Sie das gewünschte Modell im Loader. Ein Workflow, der ausschließlich **Manual Selection** nutzt, benötigt keines davon. Der Loader sucht in `ComfyUI/models/diarization/` nach den unten aufgeführten exakten Dateinamen und ignoriert alle übrigen Dateien.

| Slot | Modell | Dateien (in `ComfyUI/models/diarization/`) | Größe | Laufzeit | Dokumentation und Lizenz |
| :---: | --- | --- | --- | --- | --- |
| **A** | SortFormer v2.1 | `diar_streaming_sortformer_4spk-v2.1.onnx` ([Download](https://huggingface.co/cgus/diar_streaming_sortformer_4spk-v2.1-onnx/resolve/main/diar_streaming_sortformer_4spk-v2.1.onnx)) | 492,2 MB | `onnxruntime` | [Seite zu Modell A](../web/docs/models/sortformer_v2_1/de_DE.md): eine ONNX-Konvertierung der Community von [NVIDIAs Modell](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2.1) (NVIDIA Open Model License) |
| **B** | Sherpa - Pyannote 3.0 + ERes2Net Base | `sherpa-onnx-pyannote-segmentation-3-0/model.onnx`, aus dem entpackten [Archiv](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2) (7,0 MB)<br>`3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx` ([Download](https://github.com/k2-fsa/sherpa-onnx/releases/download/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx)) | 7,0 MB + 39,6 MB | `sherpa-onnx==1.13.8` | [Seite zu Modell B](../web/docs/models/sherpa_pyannote_3_0_eres2net_base/de_DE.md): Releases von sherpa-onnx (Apache-2.0); Segmentierungsgewichte MIT (CNRS) |
| **C** | Nemotron-3 Diarization | `Nemotron-3-Diarization.nemo` ([Download](https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/main/Nemotron-3-Diarization.nemo)) | 198,7 MB | nur `torch` / `torchaudio` | [Seite zu Modell C](../web/docs/models/nemotron3_diarization/de_DE.md): [NVIDIA](https://huggingface.co/nvidia/Nemotron-3-Diarization) (OpenMDW 1.1) |
| **D** | ERes2Net Fixed Centroids | die beiden Dateien von **B**, nichts weiter herunterzuladen | — | `sherpa-onnx==1.13.8` und `onnxruntime` | [Seite zu Modell D](../web/docs/models/eres2net_fixed_centroid/de_DE.md): nur mit angegebener Sprecherzahl, keine überlappende Sprache |

Die für das Segmentierungsmodell von B angegebene Größe ist die Größe des `.tar.bz2`-Archivs.

### Stimmumwandlung: Fun-CosyVoice3-0.5B-2512

Der **Voice Changer** benötigt dieses Modell über den **Voice Changer Model Loader**. Verwendet werden nur fünf Dateien aus [FunAudioLLM/Fun-CosyVoice3-0.5B-2512](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) (Hugging-Face-Revision `29e01c4e8d000f4bcd70751be16fa94bf3d85a18`, insgesamt etwa 2,4 GB). Vor dem Laden werden Dateigröße und SHA-256-Prüfsumme jeder Datei kontrolliert. Legen Sie die Dateien in `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/` (empfohlener Ordnername) oder in einem über `extra_model_paths.yaml` als `cosyvoice` registrierten Ordner ab. Alle fünf Dateien können auch gemeinsam in einem Unterordner davon liegen (`snapshots/<revision>/`).

| Datei | Größe | Download |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,9 kB | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,33 GB | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,2 MB | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,5 MB | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,3 MB | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Der Ordnername bestimmt nicht die Identität des Modells, wird aber im Workflow gespeichert. Stammt ein Workflow von einem Rechner mit einem anderen Ordnernamen, zeigt der Loader eine Warnung, bis Sie den passenden Ordner auf Ihrem System ausgewählt haben. Installationsschritte, Fehlermeldungen und Informationen zur Abhängigkeit `onnxruntime`: [Voice Changer Model Loader](../web/docs/nodes/NexusTools_VoiceChangerModelLoader/de_DE.md). Lesen Sie vor der Nutzung die Lizenz in der Model Card.

Genaue Größen in Byte und Prüfsummen stehen auf der Hilfeseite jedes Modells. Mit NexusTools werden keine Modellgewichte verteilt.

Unter Windows können Sie mit dem [Setup & Model Manager](#nexustools-setup-and-model-manager-windows) alle genannten Modelle installieren, prüfen und entfernen. Die Quellen sind dieselben, jeweils mit einer festgelegten Revision oder Release-Version.

---

## <a id="example-workflows"></a>🔀 Beispiel-Workflows

Sechs Beispiel-Workflows werden mit NexusTools geliefert, im Menü **Templates** von ComfyUI (und im Ordner [`workflows/`](../workflows/)).

| Workflow | Was er zeigt | Modelle | Andere Node-Pakete |
| --- | --- | --- | --- |
| [Load / Save Audio](../workflows/nexustools_load_save_audio.json) | Einen Audioabschnitt mit Start / Duration Seconds auswählen und mit Save Audio (FULL, TRIM, MERGE) exportieren. | keine | ComfyUI-Pixaroma (Notiz) |
| [Load / Save Video](../workflows/nexustools_load_save_video.json) | Einen Videoclip zuschneiden und speichern, mit Pause / Continue in Save Video. | keine | ComfyUI-Pixaroma (Notiz) |
| [Mixer](../workflows/nexustools_mixer.json) | Zwei Spuren im Mixer, FX Loader mit De-plosive, Track- und Master-Presets sowie Save Audio. | keine | ComfyUI-Pixaroma (Notiz) |
| [Speaker](../workflows/nexustools_speaker.json) | Stimmen isolieren und eine Aufnahme nach Sprechern auf einzelne Spuren verteilen. | Mel-Band RoFormer + Diarisierungsmodell A (schalten Sie im Loader nach Belieben ein anderes installiertes Modell ein) | ComfyUI-Pixaroma (Notiz) |
| [Speaker + Voice Changer + Mixer](../workflows/nexustools_speaker_voice_changer_mixer.json) | Ein bestehendes Video neu vertonen: Sprecher trennen und identifizieren, Stimmen ersetzen, mit Effekten neu mischen, alte und neue Tonspur vergleichen und das Video speichern. Das Bild wird nicht neu generiert. | Mel-Band RoFormer, Diarisierungsmodell A, Fun-CosyVoice3 (+ `onnxruntime`) | ComfyUI-Pixaroma (Notiz, Beschriftungen) |
| [Regions Generator · MiniMax H3](../workflows/nexustools_region_generator_minimax_h3.json) | Ausgewählte Videoabschnitte mit MiniMax H3 neu generieren und wieder an ihrer ursprünglichen Position einsetzen. | MiniMax H3 (siehe unten) | ComfyUI-Pixaroma, ComfyUI-KJNodes, ComfyUI-WanVideoWrapper |

**ComfyUI-Pixaroma, ComfyUI-KJNodes und ComfyUI-WanVideoWrapper sind keine Abhängigkeiten von NexusTools.** Sie werden ausschließlich in den Beispiel-Workflows eingesetzt: [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) für die Informationsnotiz (Anleitungen und Links) sowie für Beschriftungen und Hilfsnodes der umfangreicheren Workflows, [ComfyUI-KJNodes](https://github.com/kijai/ComfyUI-KJNodes) für einen Vorschau-Node im Regions-Generator-Workflow und [ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper) für die Lautheitsnormalisierung (`NormalizeAudioLoudness`). Ohne diese Erweiterungen meldet ComfyUI beim Öffnen des Workflows fehlende Nodes. NexusTools-Nodes bleiben funktionsfähig, die Informationsnotiz wird jedoch nicht angezeigt. Die MiniMax-H3-Nodes im Regions-Generator-Workflow (Sampling, Loader, VAE-Decodierung) gehören zum ComfyUI-Kern und setzen eine Version mit MiniMax-H3-Unterstützung voraus.

Vom Workflow Regions Generator verwendete MiniMax-H3-Dateien, wie in seiner Notiz aufgeführt:

| Datei | Größe | Ordner |
| --- | --- | --- |
| [`minimax_h3_fl2va_pruned_int8_convrot.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors) | 19,5 GB | `ComfyUI/models/diffusion_models/h3/` |
| [`qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors) | 14,6 GB | `ComfyUI/models/text_encoders/` |
| [`minimax_h3_video_vae_fp16.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_video_vae_fp16.safetensors) | 4,9 GB | `ComfyUI/models/vae/` |
| [`minimax_h3_audio_vae_fp32.safetensors`](https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main/vae/minimax_h3_audio_vae_fp32.safetensors) | 577 MB | `ComfyUI/models/vae/` |

Weitere Versionen des Diffusionsmodells: [Comfy-Org/MiniMax-H3](https://huggingface.co/Comfy-Org/MiniMax-H3/tree/main/diffusion_models).
Lizenz: [MiniMax-H3 LICENSE](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE).

---

## <a id="nexustools-help"></a>📚 NexusTools-Hilfe

Ein gemeinsames Hilfefenster in ComfyUI erschließt die gesamte Dokumentation der Erweiterung. Beim Öffnen oder Schließen werden weder der Workflow verändert noch eine Ausführung gestartet.

- **Kontextbezogene Hilfe:** Wählen Sie einen NexusTools-Node aus und klicken Sie in der Auswahlleiste auf **?**. Die passende Hilfeseite öffnet sich neben dem Node. Dort befindet sich auch das **⚙** des Nodes; beide Symbole fehlen, wenn ComfyUIs Option *Show selection toolbox* deaktiviert ist. Über *Installation instructions* im Diarization Models Loader gelangen Sie zu den Modellseiten.
- **Direktzugriff:** <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> oder der Befehl **NexusTools Help**. Das Tastenkürzel lässt sich in ComfyUIs Keybinding-Einstellungen ändern.
- **Suche** in Titeln, Stichwörtern und Seitentexten; die Seiten sind in Kategorien gegliedert: Erste Schritte, Audio (mit FX), Video, Werkzeuge, Diarisierung und Modelle.
- **Acht Sprachen:** Englisch, Französisch, Spanisch, Deutsch, Italienisch, vereinfachtes Chinesisch, Japanisch und Koreanisch. Nicht übersetzte Seiten erscheinen auf Englisch.
- **Einstellungen:** Die globalen Einstellungen finden Sie unter **Settings > NexusTools** (siehe [ComfyUI-Einstellungen: NexusTools](#comfyui-settings-nexustools)). Node-spezifische Einstellungen öffnen Sie über **⚙**; sie werden im Workflow gespeichert. Mit *Save as default* übernehmen Sie sie als Vorgabe für neue Nodes desselben Typs.

Für Mitwirkende: `web/nexustools_help.js` enthält die Hilfeansicht und ihre API `openNexusToolsHelp({ document, section })`, `web/nexustools_help_registry.js` den Dokumentindex und `web/nexustools_settings.js` die globalen Einstellungen. Die Seiten befinden sich unter `web/docs/<id>/<locale>.md`. Für eine neue Seite legen Sie `en_US.md` an und ergänzen den entsprechenden Registereintrag. Die englische README und [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) werden unverändert in der Hilfe angezeigt.

---

## Sicherheit

NexusTools ist für die lokale Nutzung durch eine einzelne Person gedacht: eine Person, in einem Browser auf dem Rechner, auf dem ComfyUI läuft.

ComfyUI besitzt keine Anmeldefunktion. Jeder, der den Netzwerkport erreichen kann, kann ComfyUI und damit NexusTools nutzen. Belassen Sie die Adresse bei `127.0.0.1` (Vorgabe). Bevor Sie ComfyUI mit `--listen`, einem Reverse Proxy oder Tunnel nach außen zugänglich machen, richten Sie eine Authentifizierung am Proxy ein.

Video Frame Extractor kann PNG-Dateien mit den Rechten des ComfyUI-Prozesskontos auch außerhalb des output-Ordners speichern. Vorhandene Dateien werden nie überschrieben; jeder Export erhält einen eigenen neuen Ordner.

- Vollständige Pfade im Feld Destination und **Browse…** stehen nur auf einer Seite zur Verfügung, die auf dem ComfyUI-Rechner ohne Proxy über `localhost`, `127.0.0.1` oder `[::1]` geöffnet wurde. Alle anderen Anfragen können nur in den output-Ordner exportieren.
- Diese Prüfung ist ein Zugriffsfilter, keine Authentifizierung. Jedes Programm auf dem Rechner kann sie passieren, ebenso ein SSH-Tunnel zu `localhost`.
- Bei Verwendung von `--enable-cors-header` können andere Websites die ComfyUI-API aufrufen, auch zum Export in den output-Ordner.
- Der Exportfortschritt einschließlich des Zielordners wird an alle Seiten gesendet, die mit derselben ComfyUI-Instanz verbunden sind.

**Open** in Save Video startet den Standard-Videoplayer auf dem Rechner, auf dem ComfyUI läuft. Dies gilt für jede Seite, die ComfyUI erreichen kann.

---

## Projektstruktur

```
ComfyUI-NexusTools/
    __init__.py       # extension entry point (V3 API) + the pack's HTTP routes
    nodes/            # one module per node, plus the shared diarization modules;
                      # diarization_models.py = the model catalogue / detection / bundle
    web/              # frontend extensions, the NexusTools Help (nexustools_help*.js), its pages (web/docs/)
                      # and images (web/asset/)
    locales/          # ComfyUI command labels
    workflows/        # example workflows (ComfyUI's Templates menu)
    NexusTools-Setup/ # optional Setup & Model Manager for Windows (run NexusTools-Setup.bat where it is)
    requirements.txt
    pyproject.toml
    README.md
    LICENSE           # MIT (NexusTools' own code)
    LICENSES/         # licences of the third-party code (see License below)
    THIRD_PARTY_NOTICES.md
```

Die Modelldokumentation liegt unter `web/`, da ComfyUI nur diesen Ordner der Erweiterung an den Browser ausliefert und die Hilfe darauf zugreift.

---

## Mehr erfahren

- **GitHub:** [NexusFred/ComfyUI-NexusTools](https://github.com/NexusFred/ComfyUI-NexusTools)
- 📺 **YouTube:** [NexusTools-Kanal](https://www.youtube.com/channel/UC2wRYwojAIJ42X3IH81VxkQ) (Tutorials)
- **Comfy Registry:** Herausgeber [`nexusfred`](https://registry.comfy.org/publishers/nexusfred), Paket `comfyui-nexustools`
- **Hilfe:** die [NexusTools-Hilfe](#nexustools-help) in ComfyUI und ihre Seite
  [Credits und Danksagungen](../web/docs/guides/credits/de_DE.md)

---

## <a id="changelog"></a>📋 Änderungsprotokoll

### 0.1.0 — Erste öffentliche Version

- 23 Nodes in vier Kategorien: Audio (9), Video (7), Diarisierung (3) und Werkzeuge (4), dazu die Schaltfläche Clear Results.
- Audio: Load / Preview / Save Audio mit Regionen, ein Mixer mit zehn Spuren, EQ, FX-Ketten, Presets und VU-Metern sowie ein lokaler
  Voice Changer (Fun-CosyVoice3-0.5B-2512).
- Video: Load / Save Video mit Regionen und Pause, Video Frame Extractor, Video Compare und die Kette Regions Generator (Beta) für
  MiniMax H3.
- Diarisierung: Stimmtrennung (Mel-Band RoFormer) und Sprecherdiarisierung mit vier unterstützten Modellkonfigurationen und Manual
  Selection.
- Die NexusTools-Hilfe in acht Sprachen und sechs Beispiel-Workflows.
- NexusTools Setup & Model Manager für Windows (`NexusTools-Setup/NexusTools-Setup.bat`): Installation und Entfernen von Modellen mit
  automatischer Verwaltung von `extra_model_paths.yaml`, Prüfung und Reparatur von ONNX Runtime, Sicherungen und Wiederherstellung.

---

## Lizenz

Der für NexusTools entwickelte Code steht unter der MIT-Lizenz ([`LICENSE`](../LICENSE)). Übernommener und angepasster Drittcode behält seine jeweilige ursprüngliche Lizenz:

- `nodes/nemotron3.py`, angepasst aus NVIDIA NeMo Speech und Hugging Face Transformers, steht unter der Apache License 2.0
  ([`LICENSES/Apache-2.0.txt`](../LICENSES/Apache-2.0.txt)).
- Die Architektur von Mel-Band RoFormer (`nodes/melband_roformer.py`) und der aus ComfyUI-Pixaroma angepasste Code des Hilfefensters
  behalten ihre MIT-Hinweise.
- `nodes/cosyvoice3_vc/upstream/` (Voice Changer) behält die Lizenzen seiner Quellen: CosyVoice (Apache-2.0), Matcha-TTS,
  openai-whisper und x-transformers (MIT).

Quellen, Copyright-Hinweise und Anpassungen sind in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) dokumentiert. NexusTools liefert keine Modellgewichte mit. Die jeweilige Modelllizenz ist auf der entsprechenden Seite der NexusTools-Hilfe angegeben.

## Danksagungen

Vielen Dank an Pixaroma ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)) für die Anregungen zur Gestaltung von Oberfläche und Dokumentation sowie für den Code des Hilfebrowsers, den NexusTools adaptiert; an Claude Code (Anthropic), ChatGPT / HAL (OpenAI) und Codex Desktop (OpenAI) für ihre Unterstützung bei der Entwicklung von NexusTools; sowie an die Open-Source-Projekte, deren Code hier angepasst wurde: BS-RoFormer, Music-Source-Separation-Training, NVIDIA NeMo Speech, Hugging Face Transformers, CosyVoice, Matcha-TTS, openai-whisper und x-transformers.

Die vollständigen Danksagungen finden Sie auf der entsprechenden Seite der NexusTools-Hilfe ([`../web/docs/guides/credits/de_DE.md`](../web/docs/guides/credits/de_DE.md)). Die Lizenzen des Drittanbietercodes stehen in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) und [`LICENSES/`](../LICENSES/).