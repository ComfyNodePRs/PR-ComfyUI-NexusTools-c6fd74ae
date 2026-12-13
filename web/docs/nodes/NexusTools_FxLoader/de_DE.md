# FX Loader - NexusTools {#fx-loader-nexustools}

Stellt eine Kette von Audioeffekten zusammen, etwa einen Kompressor, einen Limiter oder einen De-Plosive, für eine Spur oder den Master eines [Mixer](#doc/nodes/NexusTools_Mixer) oder für einen Abschnitt eines [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

Der FX Loader enthält die Liste der Effekte, ihre Reihenfolge und ihre Einstellungen, aber kein Audio. Der angeschlossene Kanalzug spielt
die Kette live ab, während Sie zuhören, und wendet sie an, wenn der Workflow ausgeführt wird. Die Einstellungen jedes Effekts bearbeiten
Sie in diesem Kanalzug (siehe [Wo die Einstellungen liegen](#where-the-settings-are)).

| Ausgang | Was er liefert |
| --- | --- |
| `fx` | Die FX-Kette. Verbinden Sie sie mit einem **FX**-Eingang: beim Mixer `track_1_fx` ... `track_10_fx` für eine Spur, `master_fx` für den Master; beim Voice Changer mit dem **FX**-Eingang des Abschnitts Master, New voice oder Original voice. |

Der Node hat keinen Eingang. Seine Kette wird mit dem Workflow gespeichert. (Ein älterer Workflow kann noch eine Verbindung am verborgenen
Eingang `chain` haben: Sie bleibt erhalten, beim Laden des Workflows weist eine Warnung darauf hin, und Sie sollten sie entfernen.)

![Ein FX Loader, der Track 1 steuert: der Tab FX mit einem ? an jedem Effekt und eine Kette mit dem aufgeklappten Preset Walkie-Talkie, danach Compressor](asset/help/nodes/nexustools_fx_loader_01_main.webp)

Von oben nach unten: drei Tabs (**FX**, **Presets**, **My Presets**), ein Suchfeld, die Bibliotheksliste, dann die Kopfzeile **CHAIN** und
die Kette selbst.

## Ein Loader, ein Kanalzug {#one-loader-one-strip}

Ein FX Loader steuert **einen einzigen** Kanalzug: eine Mixer-Spur, den Master oder einen Abschnitt eines Voice Changer. Seine Titelzeile
zeigt, welchen, zum Beispiel **→ Track 1**, **→ Master** oder **→ New voice**.

Eine zweite Verbindung von seinem Ausgang `fx` wird abgelehnt: Duplizieren Sie den Loader und verbinden Sie jede Kopie mit einem eigenen
Kanalzug. Ein älterer Workflow, in dem ein Loader mehrere Kanalzüge speist, lässt sich weiterhin öffnen, aber die Titelzeile zeigt
**ONE DESTINATION ONLY** in Rot, und Mixer bzw. Voice Changer verweigern die Ausführung, bis jeder Kanalzug seinen eigenen Loader hat.

Die Kette des Loaders ist die Arbeitskette des Kanalzugs. Setzt ein Mixer- oder Voice-Changer-Preset den Kanalzug (zum Beispiel aus einem
[Load & Save Preset](#doc/nodes/NexusTools_LoadPreset)), ersetzen die Effekte des Presets, was der Loader enthielt; danach bearbeiten Sie
sie frei.

## Die Bibliothek {#the-library}

Die drei Tabs legen fest, was die Liste zeigt (der Node merkt sich den geöffneten Tab):

- **FX**: die einzelnen Effekte, einer nach dem anderen.
- **Presets**: die Werks-Presets des [Cinematic-FX-Katalogs](#doc/guides/fx_catalogue), nach Familien.
- **My Presets**: Ihre gespeicherten Ketten-Presets (siehe [Save Chain und My Presets](#save-chain-and-my-presets)).

Das **Suchfeld** filtert den geöffneten Tab; jedes eingegebene Wort muss passen. In **FX** findet es einen Effekt über seinen Namen, über
die Namen seiner Regler und ihrer Auswahlmöglichkeiten, über den Namen eines Werks-Presets, das ihn verwendet, und über einige gängige
Wörter: *reverb* findet auch Space, *delay* findet auch Echo. In **Presets** durchsucht es die Namen der Presets und der Familien, in
**My Presets** die Namen Ihrer Presets.

**Ein Klick auf eine Zeile fügt sie am Ende der Kette an**: einen Effekt mit seinen Standardeinstellungen oder ein Werks-Preset mit allen
seinen Modulen. Denselben Effekt oder dasselbe Preset können Sie beliebig oft hinzufügen. In **My Presets** lädt ein Klick dieses
Ketten-Preset anstelle der ganzen Kette (ist die Kette nicht leer, werden Sie vorher gefragt).

Jede Zeile beginnt mit ihrer farbigen Markierung (siehe [Farbige Markierungen](#colored-marks)). Am rechten Ende stehen:

- in **FX** ein **?**, das die Hilfeseite dieses Effekts öffnet; es fügt nie etwas hinzu;
- **ON**, wenn das Element in der Kette ist und mindestens eine Kopie spielt, **OFF**, wenn alle Kopien auf Bypass stehen, dazu **×N**,
  wenn es N-mal in der Kette ist;
- in **My Presets** **IN USE** beim Ketten-Preset, aus dem die Kette stammt.

Fahren Sie mit der Maus über ein Werks-Preset, um seinen Tooltip zu lesen: wofür es gedacht ist und was Sie hören, danach seine Module in
ihrer Reihenfolge (zum Beispiel *Device → Radio Events → Gain*).

Die Effekte des Tabs **FX**:

| Effekt | Leitfaden |
| --- | --- |
| De-Plosive | [De-Plosive](#doc/guides/de_plosive) |
| Compressor | [Compressor](#doc/guides/compressor) |
| Limiter | [Limiter](#doc/guides/limiter) |
| Gate / Expander | [Gate / Expander](#doc/guides/gate_expander) |
| Stereo Width | [Stereo Width](#doc/guides/stereo_width) |
| Saturation / Distortion | [Saturation / Distortion](#doc/guides/saturation) |
| Gain | [Gain](#doc/guides/gain) |
| Tone | [Tone](#doc/guides/tone) |
| Device | [Device](#doc/guides/device) |
| Noise | [Noise](#doc/guides/noise) |
| Signal | [Signal](#doc/guides/signal) |
| Radio Events | [Radio Events](#doc/guides/radio_events) |
| Space | [Space](#doc/guides/space) |
| Reverse Reverb | [Reverse Reverb](#doc/guides/reverse_reverb) |
| Echo | [Echo](#doc/guides/echo) |
| Modulation | [Modulation](#doc/guides/modulation) |
| Pitch Shift | [Pitch Shift](#doc/guides/pitch_shift) |
| Perspective | [Perspective](#doc/guides/perspective) |

## Die Kette {#the-chain}

Die Kopfzeile **CHAIN** zeigt das Ketten-Preset, aus dem die Kette stammt (seinen Namen, mit **· Modified**, sobald die Kette vom
gespeicherten Stand abweicht), die Anzahl der Effekte und **Save Chain**.

Die Zeilen stehen in der Reihenfolge der Bearbeitung: Die erste Zeile wird zuerst angewendet, und jede Nummer ist die Position des Effekts.
Ein einzelner Effekt belegt eine Zeile:

- seine Markierung, seine Nummer und sein Name;
- **ON** / **OFF**: OFF setzt den Effekt auf Bypass (seine Einstellungen bleiben erhalten);
- **↑** / **↓**: nach oben oder unten verschieben;
- **✕**: entfernen.

**Ein Werks-Preset ist eine einklappbare Gruppe**: **▸** / **▾** zeigt oder verbirgt seine Module, dann folgen Markierung, Nummer, Name und
Anzahl der Module sowie **ON** / **OFF**, **↑** / **↓** und **✕** für das ganze Preset. Aufgeklappt hat jedes Modul sein eigenes
**ON** / **OFF**, **↑** / **↓** (innerhalb des Presets) und **✕**. Sobald Sie ein Modul ändern (eine Einstellung, die Reihenfolge,
ON / OFF, ein entferntes Modul), wird die Markierung des Presets rot und sein Name zeigt **· Modified**.

**Ziehen Sie eine Zeile per Drag & Drop**, um die Kette umzuordnen: Legen Sie sie auf der oberen Hälfte einer anderen Zeile ab, um sie
davor einzufügen, auf der unteren Hälfte, um sie dahinter einzufügen. Die Kopfzeile eines Presets verschiebt das ganze Preset; ein Modul
bewegt sich nur innerhalb seines eigenen Presets.

Eine leere Kette oder eine Kette, deren Effekte alle auf OFF stehen, lässt das Audio unverändert.

## Save Chain und My Presets {#save-chain-and-my-presets}

**Save Chain** speichert die ganze Kette -- ihre Effekte, Presets, Einstellungen, Reihenfolge und ON / OFF -- als Ihr eigenes Ketten-Preset,
das in jedem Workflow unter **My Presets** erscheint. Die Schaltfläche öffnet ein Menü:

- **Save as new chain preset…** fragt nach einem Namen. Ein bereits vergebener Name wird abgelehnt: Wählen Sie einen anderen.
- **Update "\<name\>"** erscheint, wenn die Kette aus einem Ihrer Ketten-Presets stammt, und ersetzt dieses Preset durch die Kette in ihrem
  aktuellen Zustand.

Beim Speichern wird nie unbemerkt ein Preset überschrieben: Nur **Update** ersetzt eines, und nur wenn Sie es auswählen.

Ein Ketten-Preset ist kein **Profile**: Ein Profile enthält die Einstellungen eines einzelnen Effekts und wird mit **Save Profile** im
FX-Bereich des Kanalzugs gespeichert ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)); ein Ketten-Preset enthält die ganze Kette.

## Farbige Markierungen {#colored-marks}

Dieselben Markierungen erscheinen im FX Loader (Bibliothek und Kette) und im FX-Bereich der Kanalzüge von Mixer und Voice Changer:

| Markierung | Bedeutung | Im FX-Bereich des Kanalzugs |
| --- | --- | --- |
| blaues ◆ | Ein einzelner Effekt | Sein Tab hat einen blauen linken Rand. |
| oranger ★ | Ein Werks-Preset im Zustand des Hinzufügens | Die Tabs seiner Module sind orange eingerahmt. |
| grüner ★ | Ihr Ketten-Preset im gespeicherten Zustand | Sein Name, rechts in der Tab-Leiste. |
| roter ★ | Ein Preset, das seit dem Hinzufügen oder Speichern geändert wurde (**· Modified**) | Der Rahmen oder der Name des Ketten-Presets wird rot. |

## Wo die Einstellungen liegen {#where-the-settings-are}

Der FX Loader stellt die Kette zusammen; **die Einstellungen jedes Effekts bearbeiten Sie in dem Kanalzug, an den er angeschlossen ist**.
Öffnen Sie den Bereich **FX** dieser Mixer-Spur bzw. des Masters ([EQ und FX](#doc/nodes/NexusTools_Mixer#eq-and-fx)) oder dieses
Voice-Changer-Abschnitts. Er zeigt einen Tab pro Effekt, die Einstellungen des ausgewählten Effekts mit **Profile**, **Save Profile** und
**Load Profile** ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)) sowie ein **?**, das die Hilfeseite dieses Effekts öffnet. Was Sie
dort ändern, wird in diesem FX Loader gespeichert, und Sie hören es sofort.

Im Mixer läuft die Kette einer Spur nach dem EQ der Spur und vor ihrem Pan; die Kette des Masters läuft nach dem Master EQ und vor dem
Master Level. In einem Voice-Changer-Abschnitt läuft die Kette nach dem EQ des Abschnitts.
