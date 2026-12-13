# NexusTools-Überblick {#nexustools-overview}

NexusTools ist eine Sammlung von ComfyUI-Nodes für Audio und Video: Ton und Bild laden, abspielen, mischen und speichern, eine Stimme verändern,
Teile eines Videos neu erzeugen und eine Aufnahme in eine Spur pro Sprecher aufteilen. Dieses Hilfefenster beschreibt die Nodes, die Modelle, die
sie brauchen, und die Audioeffekte.

Fachbegriffe werden im [Glossar](#doc/guides/glossary) erklärt.

## Hilfe öffnen {#opening-help}

- Wählen Sie einen NexusTools-Node aus und klicken Sie in der Auswahl-Werkzeugleiste von ComfyUI (der kleinen Leiste über dem
  ausgewählten Node) auf **?**: Die Hilfe öffnet sich neben dem Node, auf der Seite dieses Nodes. Die Leiste zeigt **?** nur, solange genau dieser
  ein Node ausgewählt ist, und gar nicht, wenn die ComfyUI-Einstellung *Show selection toolbox* ausgeschaltet ist.
- Drücken Sie **Alt + Shift + H**, oder führen Sie den Befehl **NexusTools Help** aus der Befehlspalette von ComfyUI aus. Das Tastenkürzel
  können Sie in den Keybinding-Einstellungen von ComfyUI ändern (der Befehl heißt *NexusTools Help*).
- Im Node Diarization Models Loader öffnet **Installation instructions** die Seite des betreffenden Modells.
- Das Öffnen oder Schließen der Hilfe ändert nie Ihren Workflow und startet nie eine Ausführung.

## Nodes {#nodes}

### Audio {#audio}

| Node | Funktion |
| --- | --- |
| [Load Audio](#doc/nodes/NexusTools_LoadAudio) | Lädt eine Audiodatei oder das AUDIO eines anderen Nodes, mit Wellenform, Regionen und FULL / TRIM / MERGE. |
| [Preview Audio](#doc/nodes/NexusTools_PreviewAudio) | Spielt das empfangene Audio ab und gibt es weiter, ohne eine Datei zu speichern, mit Pause / Continue. |
| [Save Audio](#doc/nodes/NexusTools_SaveAudio) | Speichert einen Audioclip als WAV, FLAC, MP3 oder Opus mit nummeriertem Dateinamen, mit Pause / Save. |
| [Mixer](#doc/nodes/NexusTools_Mixer) | Mischt bis zu zehn Spuren zu einem Stereoergebnis: Regionen, Level, Pan, Mute / Solo, EQ, Effekte, Presets, Pegelanzeigen und Pause / Continue. |
| [Load & Save Preset](#doc/nodes/NexusTools_LoadPreset) | Lädt ein Preset für den Mixer oder den Voice Changer aus JSON-Text, oder zeigt die aktuellen Einstellungen eines der beiden live an und speichert sie in einer Datei. |
| [FX Loader](#doc/nodes/NexusTools_FxLoader) | Baut die Effektkette einer Mixer-Spur oder des Masters auf, oder eines Stimmabschnitts im Voice Changer. |
| [VU Meter](#doc/nodes/NexusTools_VUMeter) | Zeigt den Pegel einer Spur oder des Masters während der Wiedergabe auf einem analogen VU-Meter. |
| [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) | Lässt Original voice mit der Klangfarbe von New voice sprechen (CosyVoice3): Stimmabschnitte, Auto / Manual, Generate / Update output, LEVEL MATCH, Stereo Position. |
| [Voice Changer Model Loader](#doc/nodes/NexusTools_VoiceChangerModelLoader) | Lädt das Modell zur Stimmumwandlung (Fun-CosyVoice3-0.5B-2512) für den Voice Changer. |

### Video {#video}

| Node | Funktion |
| --- | --- |
| [Load Video](#doc/nodes/NexusTools_LoadVideo) | Lädt eine Videodatei als VIDEO und ihr AUDIO, mit Player und Regionen; Frames werden erst decodiert, wenn sie gebraucht werden. |
| [Save Video](#doc/nodes/NexusTools_SaveVideo) | Speichert Frames oder ein VIDEO samt Ton als MP4 oder MKV, mit Player und Pause / Save. |
| [Regions Generator](#doc/nodes/NexusTools_RegionsGenerator) | Plant eine Erzeugung mit MiniMax H3 pro Region von Load Video: Prompt, Replace / Extend, Seed, Continue. |
| [H3 Region Conditioning](#doc/nodes/NexusTools_H3RegionReferences) | Stellt aus dem region_context des Regions Generator zusammen, was MiniMax H3 braucht, um jede Region zu erzeugen (ref2va oder fl2va). |
| [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) | Setzt die H3-Clips der Regionen wieder in die Auswahl von Load Video ein und gibt das neu aufgebaute Video samt Tonspur aus; bewahrt jeden Clip für spätere Ausführungen auf. |
| [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) | Exportiert ausgewählte Frames aus der Originalquelle eines Videos als PNG-Dateien, mit seiner eigenen Schaltfläche Extract: erster, letzter, alle, ein Bereich, am Abspielkopf, pro Region. |
| [Video Compare](#doc/nodes/NexusTools_VideoCompare) | Vergleicht zwei Videos in einem synchronen Player -- Wischblende, nebeneinander, übereinander, Überlagerung, Differenz, A/B -- mit ihrem Ton, zwei Wellenformen und einem Zeitversatz, und gibt dann das gewählte unverändert weiter. |

### Werkzeuge {#tools}

| Node | Funktion |
| --- | --- |
| [Start Seconds](#doc/nodes/NexusTools_StartSeconds) | Eine Startzeit in Sekunden, für `start_seconds` von Load Audio oder Load Video. |
| [Duration Seconds](#doc/nodes/NexusTools_DurationSeconds) | Eine Dauer in Sekunden, für `duration_seconds` von Load Audio oder Load Video. |
| [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) | Sagt, ob die gewählten Gruppen aktiv sind (ein BOOLEAN). |
| [Is Active Group Switch](#doc/nodes/NexusTools_IsActiveGroupSwitch) | Gibt einen von zwei Eingängen aus, je nachdem, ob die gewählten Gruppen aktiv sind. |
| [Clear Results](#doc/nodes/NexusTools_ClearResults) | Löscht alle NexusTools-Ergebnisse des angezeigten Workflows, damit der nächste Run sie neu berechnet. |

### Diarisierung {#diarization}

| Node | Funktion |
| --- | --- |
| [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) | Lädt für Speaker Diarization das Modell, das die Stimmen vom übrigen Ton trennt. |
| [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) | Zeigt, welche der vier unterstützten Diarisierungsmodelle installiert sind, lässt Sie eines einschalten und gibt es an Speaker Diarization weiter. |
| [Speaker Diarization](#doc/nodes/NexusTools_SpeakerDiarization) | Trennt die Stimmen ab und schneidet bis zu vier Spuren, eine pro Sprecher, mit Wellenform-Editor, Manual Selection und Pause / Regenerate / Continue. |

## Diarisierungsmodelle {#diarization-models}

NexusTools lädt nie ein Modell herunter und installiert keines. Vier Diarisierungsmodelle werden unterstützt (Sprecherdiarisierung: herausfinden, wer wann spricht);
der [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) schaltet eines davon ein. Jedes hat eine eigene Seite: was es leistet,
seine genauen Dateinamen, Ordner, Download-Quellen und Python-Pakete.

- Modell A: [SortFormer v2.1](#doc/models/sortformer_v2_1)
- Modell B: [Sherpa - Pyannote 3.0 + ERes2Net Base](#doc/models/sherpa_pyannote_3_0_eres2net_base)
- Modell C: [Nemotron-3 Diarization](#doc/models/nemotron3_diarization)
- Modell D: [ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid) (die Dateien von B; Sie müssen die Zahl der Sprecher angeben)

Speaker Diarization braucht außerdem ein Separationsmodell: siehe [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel). Alle
Modelle mit Download-Link und Ordner stehen auf einer Seite: [Modell-Downloads und Installation](#doc/models/downloads).

## Audioeffekte {#audio-effects}

Der [FX Loader](#doc/nodes/NexusTools_FxLoader) fügt einer Mixer-Spur, dem Master oder einem Stimmabschnitt des Voice Changer Effekte hinzu. Sie stellen
sie im Bereich **FX** dieses Kanalzugs ein und hören sie live.

- Effekte für die Mischung: [De-Plosive](#doc/guides/de_plosive), [Compressor](#doc/guides/compressor), [Limiter](#doc/guides/limiter),
  [Gate / Expander](#doc/guides/gate_expander), [Stereo Width](#doc/guides/stereo_width),
  [Saturation / Distortion](#doc/guides/saturation) und [Gain](#doc/guides/gain).
- Effekte für das Sounddesign: [Tone](#doc/guides/tone), [Device](#doc/guides/device), [Noise](#doc/guides/noise),
  [Signal](#doc/guides/signal), [Radio Events](#doc/guides/radio_events), [Space](#doc/guides/space),
  [Reverse Reverb](#doc/guides/reverse_reverb), [Echo](#doc/guides/echo), [Modulation](#doc/guides/modulation),
  [Pitch Shift](#doc/guides/pitch_shift) und [Perspective](#doc/guides/perspective).
- Fertige Kombinationen daraus: der [Cinematic-FX-Katalog](#doc/guides/fx_catalogue) mit Werks-Presets.

## Sprache {#language}

Die Sprache, in der sich die Hilfe öffnet, wählen Sie unter *Settings > NexusTools > General > Default Help Language*. Die Hilfe gibt es auf
Englisch (`en_US`), Französisch (`fr_FR`), Spanisch (`es_ES`), Deutsch (`de_DE`), Italienisch (`it_IT`), Chinesisch (`zh_CN`),
Japanisch (`ja_JP`) und Koreanisch (`ko_KR`); eine noch nicht übersetzte Seite erscheint auf Englisch. Namen von Nodes, Eingängen, Ausgängen und Widgets,
Backend-IDs, Dateinamen und Pfade werden nie übersetzt.

## Einstellungen {#settings}

NexusTools kennt zwei Arten von Einstellungen.

**Globale Einstellungen** unter *Settings > NexusTools* gehören zu Ihrem ComfyUI-Benutzerprofil: Sie werden nie in einem Workflow
gespeichert, und wenn Sie eine ändern, ändert sich kein Workflow. Jede einzelne ist auf der Seite [NexusTools-Einstellungen](#doc/guides/settings)
beschrieben.

| Gruppe | Einstellungen |
| --- | --- |
| **General** | Default Help Language. |
| **Appearance** | NexusTools Default Color, Node Header Color, Node Body Color, Pause Color, Pass Color sowie Reset Colors to Factory Defaults. Eine Farbe, die Sie einem Node direkt gegeben haben, bleibt erhalten. |
| **Load Audio** | Waveform Color (gemeinsam mit Preview Audio und Save Audio) und ihr Zurücksetzen sowie der Default Output Mode (Standard oder Advanced) neuer Load-Audio-Nodes. |
| **Audio** | Mixer Sample Rate: 44,1, 48 (Standard) oder 96 kHz, die Samplerate, mit der jeder Mixer arbeitet. |
| **Video Frame Extractor** | Default Output Directory: wohin ein Node exportiert, dessen Feld Destination leer ist. |
| **Regions Assembler** | Default Cache Retention (wie lange ein neuer Regions Assembler einen erzeugten H3-Clip nach der letzten Verwendung aufbewahrt: standardmäßig 48 Stunden) und die zugehörigen Custom-Stunden. |
| **Drag & Drop** | Der Node, der entsteht, wenn Sie ein Bild, ein Video oder eine Audiodatei auf eine freie Stelle des Canvas ziehen. |
| **Canvas** | Pin / Unpin: zeigt (Enabled, Standard) oder verbirgt (Disabled) die Schaltfläche [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) in der Auswahl-Werkzeugleiste. |
| **Notifications** | Wie ein Node, der an seiner Pause wartet, Sie darauf hinweist: mit Beep (und seinem Ton), mit Beep Visual (und seinem Effekt und seiner Farbe) oder gar nicht. Nodes auf **Global** folgen dieser Einstellung. |
| **Node Defaults** | Export, Import und Zurücksetzen der Standardwerte, mit denen neue Nodes starten (das, was **Save as default** schreibt). |
| **Factory Reset** | Reset ALL NexusTools Settings to Factory Defaults: jede globale Einstellung und jeder gespeicherte Node-Standardwert. Workflows und vorhandene Nodes bleiben unverändert. |

**Node-Einstellungen** gehören zu einem einzelnen Node und werden mit ihm im Workflow gespeichert. Wählen Sie den Node aus und klicken Sie in der
Auswahl-Werkzeugleiste von ComfyUI auf ⚙. In diesem Fenster wendet **Save** die Einstellungen auf diesen Node an; **Save as default** macht sie zusätzlich zu den
Startwerten jedes neuen Nodes dieses Typs, vorhandene Nodes behalten ihre eigenen. Jede Node-Seite beschreibt ihr Fenster. Das Fenster von
Speaker Diarization enthält zum Beispiel die Einstellung **Regenerate Scope** (*Automatic (Group / Workflow)*, *Full Workflow* oder
*Current Group*, siehe [Regenerate Scope](#doc/nodes/NexusTools_SpeakerDiarization#regenerate-scope)) und die Begrenzung für Continue
(siehe [Begrenzung des Continue-Checkpoints](#doc/nodes/NexusTools_SpeakerDiarization#continue-checkpoint-limit)).
