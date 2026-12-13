# Speaker Diarization - NexusTools {#speaker-diarization-nexustools}

Teilt eine Aufnahme in eine Spur pro Sprecher auf, bis zu **vier**, dazu `vocals` (nur die Stimmen) und `non_vocals` (alles andere).

Damit isolieren Sie die Stimme einer einzelnen Person, zum Beispiel vor einem [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) oder einem [Mixer](#doc/nodes/NexusTools_Mixer). Diarisierung heißt: herausfinden, wer wann spricht. Der Node braucht einen [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel), der die Stimmen vom übrigen Ton trennt, und einen [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader), der die Sprecher unterscheidet. In seinem Wellenform-Editor können Sie das Ergebnis prüfen, anhören und von Hand korrigieren.

![Speaker Diarization in Pause: Regenerate, Continue, Manual Selection und die Wellenformen der Sprecher, der Vocals und der Non-Vocals](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## Verbindungen {#connections}

| Eingang | Bedeutung |
| --- | --- |
| `separation_model` | Ein Modell aus [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel). Erforderlich. |
| `diarization_models` | Das Bundle aus dem Diarization Models Loader. Optional: nicht nötig, wenn **Manual Selection** auf ON steht. |
| `audio` | Das gemischte Audio, das verarbeitet werden soll. |
| `num_speakers` | `0`: Das Modell ermittelt die Zahl der Sprecher. `1`-`4`: Sie geben die Zahl vor. |

| Ausgang | Bedeutung |
| --- | --- |
| `speaker_1` ... `speaker_4` | Eine Spur pro Sprecher, so lang wie der Eingang: die Vocals innerhalb der Regionen dieses Sprechers, überall sonst Stille. Ein nicht belegter Sprecher liefert eine stille Spur in voller Länge. |
| `vocals` | Die abgetrennten Vocals. |
| `non_vocals` | Alles andere. |
| `segments_info` | Die Regionen und wie sie entstanden sind (siehe [segments_info](#segments-info) unten). |
| `num_speakers` | Die Zahl der gefundenen Sprecher (bei Manual Selection: die Zahl der Sprecher mit mindestens einer Region, `0`, wenn es keine gibt). |

Die Sprecherspuren werden immer aus `vocals` geschnitten, nie aus dem ursprünglichen Mix.

## Welches Modell läuft {#which-model-runs}

Es läuft das Modell, das im Loader eingeschaltet ist; der Loader lässt nur eines zu. Ist dieses Modell nicht bereit (fehlt, ist
unvollständig oder ohne sein Python-Paket), bricht der Node mit einem Fehler ab: Er weicht nie unbemerkt auf ein anderes Modell aus. Ist kein
Modell eingeschaltet, sind mehrere eingeschaltet oder ist kein Loader verbunden, sagt die Fehlermeldung genau das.

Modell D braucht ein fest vorgegebenes `num_speakers` (1–4) und legt überlappende Sprache nie in zwei Spuren: siehe
[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).

Geladen wird nur das Modell, das läuft. Die Statusmeldungen sind auf der Seite
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status) erklärt.

## Minimum Region Duration {#minimum-region-duration}

Damit entfernen Sie sehr kurze Regionen, etwa ein Husten oder ein einzelnes Wort, das dem falschen Sprecher zugeordnet wurde. Die Einstellung
steht im ⚙-Fenster dieses Speaker (Abschnitt **Diarization**): 0 bis 5000 ms, Standard 0. Nach der Diarisierung wird jede Sprecherregion
entfernt, die kürzer ist als dieser Wert; eine Region von genau dieser Länge bleibt, und 0 behält jede Region. Keine Grenze verschiebt sich,
benachbarte Regionen werden nicht zusammengelegt, und Überlappungen bleiben bestehen. Ein Sprecher, dem keine Region bleibt, wird
entfernt, und die folgenden Sprecher rücken eine Spur nach oben (aus `speaker_3` wird zum Beispiel `speaker_2`); `num_speakers`
zählt dann nur noch die verbleibenden, und `segments_info` vermerkt es. Diese Regel gilt für jedes Modell: A, B, C und D.

Eine Änderung verändert die angezeigte Wellenform nicht: Klicken Sie auf **Save** und dann auf Run oder Regenerate, um das neue Ergebnis zu erhalten. Ein Workflow,
der gespeichert wurde, bevor es diese Einstellung gab, behält den Wert seines früheren Eingangs `min_duration_on_ms`.

## Manual Selection {#manual-selection}

Mit **Manual Selection** auf ON entfällt die Diarisierung: Sie ziehen die Regionen jedes Sprechers selbst auf. Die Vocals werden weiterhin
abgetrennt, aber kein Diarisierungsmodell wird geladen oder ausgeführt; ein Loader ist also nicht nötig. Die Sprecherspuren werden nur innerhalb
der Regionen, die Sie aufziehen, aus den Vocals geschnitten. `diarization_models`, `num_speakers` und Minimum Region Duration wirken dann nicht. Ausnahme: Sobald ein anderes Diarisierungsmodell ausgewählt ist, diarisiert der nächste Run damit (siehe unten).

Wenn Sie Manual Selection einschalten, bleiben die gerade angezeigten Regionen als Ausgangspunkt erhalten; so können Sie ein
automatisches Ergebnis korrigieren, statt von vorn anzufangen. **Clear Regions** leert alle vier Lanes.

**Wechsel des Diarisierungsmodells.** Manuelle Regionen merken sich das Diarisierungsmodell des automatischen Ergebnisses, von dem sie ausgingen. Solange dieses Modell im Diarization Models Loader ausgewählt ist, behält ein Run (Pause oder Pass) Ihre Regionen. Sobald ein anderes Modell ausgewählt ist, führt der nächste Run damit eine automatische Diarisierung aus, bei Pause wie bei Pass: Ihre Regionen werden nur ersetzt, wenn sie gelingt, und Manual Selection wird dann ausgeschaltet; schlägt sie fehl oder wird sie unterbrochen, bleiben Manual Selection und Ihre Regionen, wie sie waren. Das bloße Auswählen eines Modells ändert Ihre Regionen nie; wählen Sie das ursprüngliche Modell wieder aus, ist die Änderung aufgehoben. Regionen, die ohne automatisches Ergebnis gezeichnet oder von einer älteren NexusTools-Version gespeichert wurden, merken sich kein Modell: Run behält sie. **Continue** führt nie ein Modell aus: Es sendet die angezeigten Regionen. **Regenerate** führt immer eine automatische Diarisierung mit dem ausgewählten Modell aus.

## Wellenform-Editor und Wiedergabe {#waveform-editor-and-playback}

Nach einer Ausführung bekommt jeder Sprecher eine Lane: die Vocals, darüber die Regionen dieses Sprechers.

- **Automatische Ergebnisse sind schreibgeschützt.** Ein Klick auf eine Region wählt sie aus und setzt den Abspielkopf dorthin; führen Sie
  den Mauszeiger über eine Region, um sie in Schleife zu hören.
- **Manual Selection macht die Lanes bearbeitbar:** Ziehen Sie auf einer freien Stelle der Lane, um eine Region anzulegen, ziehen Sie
  an ihren Rändern, um ihre Länge zu ändern, ziehen Sie sie in der Mitte, um sie zu verschieben, drücken Sie Delete, um die ausgewählte
  Region zu löschen, oder tippen Sie genaue Werte für Start / End ein. Regionen in derselben Lane dürfen sich nicht überlappen. Nach
  einem Klick in den Editor macht **Ctrl+Z** rückgängig (auch **Clear Regions**), **Ctrl+Shift+Z** oder **Ctrl+Y** stellt wieder her,
  und **Ctrl+C**, **Ctrl+X** und **Ctrl+V** kopieren, ausschneiden und einfügen die ausgewählte Region.
- **Play** auf einer Lane spielt die Spur dieses Sprechers ab dem Abspielkopf in Schleife ab, bis Sie anhalten. Die Wiedergabe
  enthält immer Ihre letzten Änderungen: Eine neue Ausführung ist nicht nötig.

## Pause, Pass, Regenerate und Continue {#pause-pass-regenerate-and-continue}

Diese Bedienelemente sitzen im Block auf dem Node. Sie bestimmen, wann der Workflow hinter dem Speaker weiterläuft; was der Node
berechnet, ändern sie nie.

| Bedienelement | Funktion |
| --- | --- |
| **Pause** | Bei einer normalen Ausführung hält der Workflow an diesem Node an, damit Sie prüfen und bearbeiten können. Was dahinter kommt, läuft nicht. Das Ergebnis wird für **Continue** aufbewahrt. |
| **Pass** | Der Node verhält sich wie jeder andere Node: Der Workflow läuft ohne Halt durch. Es wird kein Continue-Ergebnis aufbewahrt, und es wird auch keines gebraucht. |
| **Continue** | Nur bei Pause: setzt den Workflow **hinter** diesem Node mit dem angehaltenen Ergebnis fort, ohne den Speaker oder irgendetwas davor erneut auszuführen (siehe [Continue](#continue)). Der Schalter bleibt auf Pause. Die Einstellung Regenerate Scope spielt dafür keine Rolle. Bei Pass wird Continue nur nach einer Bearbeitung mit Manual Selection angeboten (siehe [Continue](#continue)). |
| **Regenerate** | Führt diesen Node mit seinen aktuellen Einstellungen erneut aus, bei Pause wie bei Pass. Nur verfügbar, wenn sich seit der letzten erfolgreichen Ausführung dieses Nodes etwas geändert hat, auch an den Schaltern des Loaders und, je nach [Regenerate Scope](#regenerate-scope), an dem, was davor liegt. Ist es nicht möglich, nennt es den Grund (siehe unten). Bei Manual Selection auf ON schaltet Regenerate Manual Selection aus und führt die automatische Diarisierung aus. Solange ein Ergebnis von Manual Selection angezeigt wird, bleibt es auch ohne Änderung verfügbar, um zur automatischen Diarisierung mit dem ausgewählten Modell zurückzukehren. Schlägt es fehl oder wird es unterbrochen, kommen Manual Selection und Ihre Regionen zurück. |

Für einen Speaker in einem Subgraph gibt es Regenerate und Continue nicht; Pause und Pass funktionieren dort weiterhin.

## Regenerate Scope {#regenerate-scope}

**Regenerate Scope** legt fest, was **Regenerate** erneut ausführt. Es ist eine Einstellung dieses Speaker in seinem ⚙-Fenster
(Abschnitt **Regenerate**) und wird mit dem Workflow gespeichert (siehe [Einstellungen](#settings)). Eine Änderung führt nie etwas aus.

| Wert | Was Regenerate tut |
| --- | --- |
| **Automatic (Group / Workflow)** (Standard) | Speaker außerhalb jeder Gruppe: der ganze Workflow, auf normalem Weg. Speaker in einer verwendbaren Gruppe: [Regenerate auf die Gruppe begrenzt](#scoped-regenerate). Speaker in einer Gruppe, die sich nicht verwenden lässt: Regenerate bricht mit einer Meldung ab. |
| **Full Workflow** | Immer der normale Weg über den ganzen Workflow, ob der Speaker in einer Gruppe liegt oder nicht. |
| **Current Group** | Setzt eine verwendbare Gruppe um den Speaker und einen Checkpoint für diese Gruppe voraus. Führt nie den ganzen Workflow aus. |

Eine *verwendbare Gruppe* ist eine Gruppe, die den Node Speaker Diarization enthält und deren Grenze sich eindeutig bestimmen lässt (ein Pfad, der
die Gruppe verlässt und wieder in sie hineinführt, macht sie zum Beispiel unbrauchbar).

**NexusTools weicht nie unbemerkt auf den ganzen Workflow aus.** Nutzt Automatic gerade eine Gruppe oder ist Current
Group gewählt, und lässt sich das begrenzte Regenerate nicht ausführen, **bricht** NexusTools **ab**: Eine Meldung nennt den Grund, und
nichts kommt in die Warteschlange. Der ganze Workflow läuft nur, wenn Sie **Full Workflow** wählen (oder selbst Queue Prompt drücken).
Typische Gründe:

| Meldung | Grund |
| --- | --- |
| Speaker is not inside a usable group. | Current Group ist gewählt, und der Speaker liegt in keiner Gruppe. |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | Unbrauchbare Gruppe: Ihre Grenze lässt sich nicht bestimmen. |
| Speaker checkpoint is no longer available. Run the workflow again. | Checkpoint fehlt: Es wurde noch nichts mitgeschnitten, oder der Mitschnitt ist weg. |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | Gruppengrenze geändert: Die Verbindungen, die in die Gruppe führen, sind andere als bei der letzten Ausführung. |
| Scoped Regenerate currently supports AUDIO group boundaries only. | Nicht unterstützte DATA-Grenze: Etwas anderes als Audio führt in die Gruppe. |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | Abhängigkeit von DATA außerhalb: Ein nachfolgender Node braucht Daten von außerhalb der Gruppe, die nicht mitgeschnitten wurden. |

Andere Meldungen folgen demselben Muster: Führen Sie den Workflow mit Queue Prompt erneut aus, dann Regenerate.

## Begrenztes Regenerate {#scoped-regenerate}

Ist Regenerate auf die Gruppe begrenzt (ein Speaker in einer verwendbaren Gruppe, mit Automatic oder Current Group), führt es nicht den
ganzen Workflow erneut aus:

- Das **Audio, das in die Gruppe hineinläuft, wird** bei jeder normalen Ausführung (Queue Prompt) **mitgeschnitten**. Regenerate verwendet
  diesen Mitschnitt wieder; die aufwendige Arbeit vor der Gruppe, also das Laden, Erzeugen oder Bearbeiten des Audios,
  läuft **nicht** noch einmal.
- Die Nodes **innerhalb der Gruppe**, auch der Speaker, werden mit ihren aktuellen Werten neu berechnet.
- Einstellungen, die **von außen** in die Gruppe kommen (ein Modell, eine Zahl, ein Schalter), bleiben aktuell: Haben Sie eine davon
  geändert, verwendet der neue Durchgang den neuen Wert.
- **Pause:** Die Ausführung hält am Speaker an; was dahinter kommt, läuft nicht. **Pass:** Nach dem neuen Durchgang läuft der Workflow
  hinter dem Speaker weiter.
- Ändern Sie nur die **eingefrorenen Daten vor der Gruppe** (zum Beispiel eine neue Quelldatei oder einen neuen Seed vor der Gruppe), wird
  das begrenzte Regenerate dadurch nicht verfügbar, denn es würde ohnehin den Mitschnitt wiederverwenden. Eine solche Änderung übernehmen Sie
  mit Queue Prompt.
- Ein normales **Queue Prompt erneuert den Mitschnitt** nach einer erfolgreichen Ausführung. Regenerate lässt ihn unverändert; Sie können
  Regenerate also beliebig oft wiederholen. Nach dem Neuladen der Seite gibt es keinen Mitschnitt: Führen Sie den Workflow zuerst einmal aus.
- Hat sich etwas geändert, ist ein begrenzter Durchgang aber nicht möglich, bleibt Regenerate verfügbar, und ein Klick darauf erklärt den Grund.

## Continue {#continue}

Nach einem erfolgreichen Speaker-Ergebnis in **Pause** verwendet **Continue** genau dieses Ergebnis wieder und führt nur aus, was
**hinter** dem Speaker liegt. Der Speaker, die Nodes davor und jede aufwendige Audioerzeugung weiter vorn laufen **nicht** noch einmal.
Continue verwendet das angehaltene Speaker-Ergebnis auch dann, wenn der normale Ausführungs-Cache von ComfyUI nicht mehr zur
Verfügung steht.

- **Nur bei Pause.** Eine erfolgreiche Ausführung oder ein erfolgreiches Regenerate in Pause bewahrt das Ergebnis für Continue auf. Bei
  **Pass** wird kein Continue-Ergebnis aufbewahrt: Der Workflow läuft ohnehin von selbst weiter. Eine Ausnahme: Bei Pass wendet
  Continue nach einer Bearbeitung mit Manual Selection die geänderten Regionen auf die Vocals des letzten Ergebnisses an und läuft
  weiter, ohne den Speaker erneut auszuführen.
- **Was danach kommt, bleibt aktuell.** Das angehaltene Speaker-Ergebnis steht fest, aber die Nodes dahinter verwenden ihre **aktuellen**
  Werte. Zum Beispiel: Pause, ein Gain oder einen Effekt hinter dem Speaker ändern, Continue: Dasselbe Speaker-Ergebnis läuft durch die
  neue Einstellung.
- **Beliebig oft wiederholen.** Jedes Continue verwendet dasselbe angehaltene Ergebnis; Sie können also die nachfolgenden Nodes
  anpassen und erneut Continue drücken, ohne den Speaker auszuführen. Continue erzeugt nie ein neues Speaker-Ergebnis.
- **Regenerate oder Continue.** **Regenerate** berechnet den Speaker neu (aus dem Eingang seiner Gruppe, wenn es begrenzt ist).
  **Continue** behält das aktuelle angehaltene Ergebnis und läuft weiter. Ein erfolgreiches Regenerate in Pause ersetzt das
  Ergebnis, das spätere Continues verwenden.

### Wenn Continue nicht möglich ist {#when-continue-cannot-be-used}

Continue verwendet nur ein Ergebnis wieder, das noch zum Speaker passt. Nach einer Änderung, die das Ergebnis des Speaker verändern
würde (eine Speaker-Einstellung, eine wirksame Änderung davor oder innerhalb seiner Gruppe, ein Schalter am Loader), ist das ältere
Ergebnis veraltet. Führen Sie zuerst Regenerate (oder Run) in Pause aus; dieses Ergebnis verwendet Continue dann. Eine Bearbeitung mit
Manual Selection oder **Clear Regions** am selben Audio ist die Ausnahme: Continue wendet diese Regionen direkt auf die angehaltenen Vocals an. Das gilt auch, wenn inzwischen ein anderes Diarisierungsmodell ausgewählt wurde: Continue sendet die bearbeiteten Regionen und führt dieses Modell nicht aus. Ein automatisches Ergebnis ist bei einem anderen ausgewählten Modell veraltet: Führen Sie zuerst Run oder Regenerate aus.

**NexusTools weicht nie unbemerkt aus.** Fehlt das Continue-Ergebnis, ist es beschädigt oder veraltet, oder wurde es wegen der
Begrenzung unten nicht aufbewahrt, **bricht** NexusTools **ab**: Eine Meldung nennt den Grund, und nichts kommt in die Warteschlange.
Es führt weder den Speaker noch das, was davor liegt, erneut aus und startet auch nicht den ganzen Workflow.

| Meldung | Bedeutung |
| --- | --- |
| No Speaker Continue checkpoint is available. | Es wurde noch nichts aufbewahrt: Führen Sie den Workflow zuerst in Pause aus. |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | Das aufbewahrte Ergebnis fehlt oder ist beschädigt. |
| Speaker changed. Regenerate before Continue. | Der Speaker hat sich seit seinem angehaltenen Ergebnis geändert. |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | Das Audio war länger als die [Begrenzung des Continue-Checkpoints](#continue-checkpoint-limit) (hier 3 Minuten). Die Begrenzung steht im ⚙-Fenster dieses Speaker. |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | Ein nachfolgender Node braucht Daten, die nicht aus dem aufbewahrten Ergebnis stammen. |
| Nothing after Speaker to continue. | Hinter dem Speaker liegt kein Ausgabe-Node. |
| Speaker preview audio is no longer available. Run the workflow again. | Continue nach einer Bearbeitung mit Manual Selection bei Pass: Das Vorschau-Audio des letzten Ergebnisses ist nicht mehr vorhanden. |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | Continue nach einer Bearbeitung mit Manual Selection bei Pass: Das Vorschau-Audio lässt sich nicht verwenden. |

Andere Meldungen folgen demselben Muster: Führen Sie den Workflow mit Queue Prompt erneut aus, dann Continue.

### Begrenzung des Continue-Checkpoints {#continue-checkpoint-limit}

Die Begrenzung des Continue-Checkpoints legt fest, wie lang ein angehaltenes Ergebnis höchstens sein darf, damit es für Continue aufbewahrt wird: **1 minute**,
**3 minutes** (Standard), **5 minutes**, **10 minutes** oder **20 minutes**. Es ist eine Einstellung dieses Speaker in seinem ⚙-Fenster
(**Continue > Maximum audio duration**) und wird mit dem Workflow gespeichert (siehe [Einstellungen](#settings)).

- Sie gilt **nur** für das, was für Continue aufbewahrt wird. Sie begrenzt nicht, was der Speaker verarbeiten kann, und ändert
  Regenerate nicht.
- Längeres Audio wird ganz normal verarbeitet; nur das Continue-Ergebnis wird nicht aufbewahrt, und Continue weist darauf hin.
- Eine Änderung gilt nur für **künftige** Ausführungen. Beispiel: 4 Minuten Audio bei einer Begrenzung von 3 Minuten ergeben kein
  Continue-Ergebnis. Heben Sie die Begrenzung auf 5 Minuten an, kommt für das vorhandene Ergebnis keines hinzu: Führen Sie für den
  Speaker erneut Run oder Regenerate in Pause aus, dann Continue.

### Nach einem Neuladen oder Neustart {#after-a-reload-or-a-restart}

Das Continue-Ergebnis gehört zur aktuellen Sitzung der Seite. Nach dem Neuladen der Seite, dem erneuten Öffnen des Workflows oder einem
Neustart von ComfyUI sollten Sie sich nicht darauf verlassen: Führen Sie für den Speaker erneut Run oder Regenerate in Pause aus, bevor
Sie Continue verwenden.

## Einstellungen {#settings}

Wählen Sie den Speaker aus und klicken Sie in der Auswahl-Werkzeugleiste von ComfyUI auf ⚙: Es öffnet sich **Speaker Settings**. Diese Einstellungen gehören zu **diesem Node**: Sie werden mit ihm im
Workflow gespeichert, und ein kopierter oder duplizierter Speaker nimmt sie mit. Zwei Speaker können unterschiedliche Einstellungen haben.

| Abschnitt | Einstellungen |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration), in ms. |
| **Regenerate** | [Regenerate Scope](#regenerate-scope). |
| **Continue** | **Maximum audio duration**: die [Begrenzung des Continue-Checkpoints](#continue-checkpoint-limit). |
| **Pause \| Pass** | **New node behavior**: ob ein neuer Speaker in Pause oder Pass startet. Das zählt nur mit Save as default; dieser Speaker behält die Stellung Pause \| Pass, die am Node eingestellt ist. |
| **Notifications** | Wie dieser Speaker Sie aufmerksam macht, wenn er an seiner Pause anhält: **Global** (die NexusTools-Einstellungen) oder **Custom**, die eigene Wahl dieses Nodes: **Beep** (mit seinem Ton) oder **Beep Visual** (mit seinem Effekt und seiner Farbe, bei Center Alert mit seiner Alert Message), immer nur eines, oder keines. |
| **Waveform** | Die Farbe jeder Sprecher-Lane und der Wellenformen von Vocals / Non-Vocals, die Höhe der Lanes für Sprecher, Vocals und Non-Vocals sowie der **Waveform Gap** zwischen den Lanes (0 bis 16 px). Ist der Node für höhere Lanes zu niedrig, wächst er mit. |
| **Buttons** | Die Farben von **Regenerate**, **Continue**, **Manual Selection** (solange eingeschaltet) und **Clear Regions**. Pause und Pass verwenden die NexusTools-Farben für Pause und Pass (*Settings > NexusTools > Appearance*). |

Die Änderungen erscheinen auf dem Node, solange das Fenster offen ist; behalten wird nichts, bevor Sie speichern.

- **Save**: wendet die Einstellungen auf diesen Speaker an. Eine neue Minimum Region Duration gilt ab der nächsten Ausführung (Run oder Regenerate).
- **Save as default**: speichert auf diesem Speaker und macht diese Einstellungen dann zu den Startwerten jedes **neuen** Speaker. Vorhandene Speaker und
  Workflows behalten ihre eigenen. Notifications gehören nicht zu den Standardwerten: Ein neuer Speaker verwendet Global.
- **Reset** zeigt Ihre gespeicherten Standardwerte, **Factory reset** die eingebauten Einstellungen (und Pause). Beide setzen Notifications wieder auf
  Global. Keines von beiden speichert von sich aus etwas.
- Schließen Sie das Fenster auf andere Weise (×, Escape, ein Klick daneben), wird abgebrochen.

Die gespeicherten Standardwerte können Sie unter *Settings > NexusTools > Node Defaults* exportieren, importieren oder zurücksetzen. Ein Speaker aus einem Workflow,
der gespeichert wurde, bevor Speaker eigene Einstellungen hatten, öffnet sich mit den Einstellungen, die diese Installation damals für Speaker verwendete. Einstellungen,
die eine neuere NexusTools-Version gespeichert hat, werden angezeigt, lassen sich aber nicht ändern: Das Fenster weist darauf hin.

![Das Fenster Speaker Settings: Diarization, Regenerate, Continue, Pause | Pass, Notifications, Waveform und Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info {#segments-info}

Eine Beschreibung des Ergebnisses, für die Nodes oder Skripte, die sie auslesen. `schema_version` 1: `num_speakers_detected`, `segments`
(jeweils mit `start_sec`, `end_sec` und `speaker_index`, der bei 0 beginnt: 0 ist `speaker_1`), `notes` und `source`, das `automatic`, `edited`
(gespeicherte bearbeitete Regionen haben das automatische Ergebnis ersetzt) oder `manual` ist.
