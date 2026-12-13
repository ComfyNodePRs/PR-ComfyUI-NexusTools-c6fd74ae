# Unpin {#unpin}

Lösen gibt einen angehefteten Node oder eine angeheftete Gruppe wieder frei, sodass sie sich wieder verschieben und in der Größe ändern
lassen. NexusTools ergänzt die Auswahl-Werkzeugleiste von ComfyUI (die kleine Leiste über einer Auswahl) um eine Schaltfläche **Unpin**,
mit der Sie die ausgewählten Nodes und Gruppen mit einem Klick lösen. Die meisten Schritte spart das bei Gruppen:

- **Ohne NexusTools:** Rechtsklick auf die Gruppe → **Edit Group** → **Unpin**.
- **Mit NexusTools:** Gruppe auswählen → in der Auswahl-Werkzeugleiste auf **Unpin** klicken.

NexusTools löst selbst nichts: Die Schaltfläche führt den Befehl **Pin/Unpin Selected Items** von ComfyUI aus, das Ergebnis ist also
genau das Lösen von ComfyUI. Es funktioniert mit jedem Node und jeder Gruppe, ob von NexusTools oder nicht.

![Die Auswahl-Werkzeugleiste mit der Schaltfläche Unpin, der zweiten von rechts](asset/help/nodes/nexustools_unpin_01_main.webp)

## Verwendung {#how-to-use-it}

1. Wählen Sie eine oder mehrere Gruppen oder Nodes aus, die alle angeheftet sind (siehe [Pin](#doc/guides/pin)).
2. Klicken Sie in der Auswahl-Werkzeugleiste auf **Unpin** (das Symbol mit der durchgestrichenen Pinnadel).

Die Schaltfläche wird danach wieder zu **Pin**.

## Was sich ändert {#what-changes}

Eine gelöste Gruppe lässt sich wieder verschieben und in der Größe ändern.

Ein gelöster Node lässt sich wieder verschieben, in der Größe ändern und einklappen, verliert die Pinnadel neben seinem Titel und bewegt
sich wieder mit seiner Gruppe.

Sonst ändert sich nichts: Eingänge, Widgets und Ausgänge bleiben erhalten. Der Workflow speichert die Änderung: Beim nächsten Öffnen ist
das Element gelöst.

## Wann Sie es einsetzen {#when-to-use-it}

- Eine angeheftete Gruppe mit einem Klick lösen, ohne den Umweg über ihr Kontextmenü.
- Einen Workflow neu anordnen, dessen Layout mit Pin fixiert wurde.
- Die Größe eines angehefteten Mixer- oder Speaker-Diarization-Nodes ändern.

## Einschränkungen {#limits}

- Die Schaltfläche erscheint nur, wenn alle ausgewählten Nodes oder Gruppen angeheftet sind. Bei einer Auswahl, die angeheftete und nicht
  angeheftete Elemente mischt, erscheint weder Pin noch Unpin: Der Befehl von ComfyUI würde einige davon lösen und die anderen anheften.
- Gelöst werden nur Nodes und Gruppen. Andere ausgewählte Elemente, etwa Reroutes, bleiben unverändert.
- Die Menüs von ComfyUI bleiben, wie sie sind: Das Kontextmenü eines Nodes enthält **Pin** / **Unpin**, das einer Gruppe **Edit Group** →
  **Pin** / **Unpin**. Mit Nodes 2.0 zeigen neuere ComfyUI-Versionen im Kontextmenü einer Gruppe kein Unpin: Die Schaltfläche in der
  Werkzeugleiste ist dann der direkte Weg.

## Ein- und Ausschalten {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (Standard): Die Schaltflächen Pin und Unpin werden angezeigt.
- **Disabled**: NexusTools zeigt keine Schaltfläche Pin oder Unpin. Bereits angeheftete Elemente bleiben angeheftet; um sie zu lösen,
  verwenden Sie die Menüs von ComfyUI oder setzen die Einstellung wieder auf **Enabled**.

Die Änderung wirkt sofort, ohne ComfyUI neu zu starten.
