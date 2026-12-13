# Pin {#pin}

Anheften fixiert einen Node oder eine Gruppe an ihrem Platz, sodass ein versehentlicher Klick oder ein Ziehen sie weder verschieben noch
in der Größe ändern kann. NexusTools ergänzt die Auswahl-Werkzeugleiste von ComfyUI (die kleine Leiste über einer Auswahl) um eine
Schaltfläche **Pin**, mit der Sie die ausgewählten Nodes und Gruppen mit einem Klick anheften. Die meisten Schritte spart das bei Gruppen:

- **Ohne NexusTools:** Rechtsklick auf die Gruppe → **Edit Group** → **Pin**.
- **Mit NexusTools:** Gruppe auswählen → in der Auswahl-Werkzeugleiste auf **Pin** klicken.

NexusTools heftet selbst nichts an: Die Schaltfläche führt den Befehl **Pin/Unpin Selected Items** von ComfyUI aus, das Ergebnis ist also
genau das Anheften von ComfyUI. Es funktioniert mit jedem Node und jeder Gruppe, ob von NexusTools oder nicht.

![Die Auswahl-Werkzeugleiste mit der Schaltfläche Pin, der zweiten von rechts](asset/help/nodes/nexustools_pin_01_main.webp)

## Verwendung {#how-to-use-it}

1. Wählen Sie eine oder mehrere Gruppen oder Nodes aus, die nicht angeheftet sind.
2. Klicken Sie in der Auswahl-Werkzeugleiste auf **Pin** (das Pinnadel-Symbol).

Die Schaltfläche wird dann zu [Unpin](#doc/guides/unpin), womit Sie das Anheften auf dieselbe Weise wieder lösen.

## Was sich ändert {#what-changes}

Eine angeheftete Gruppe lässt sich weder verschieben noch in der Größe ändern.

Ein angehefteter Node:

- lässt sich weder verschieben noch in der Größe ändern und auch nicht einklappen;
- zeigt eine Pinnadel neben seinem Titel;
- bleibt an seinem Platz, wenn die Gruppe um ihn herum verschoben wird;
- funktioniert weiter wie zuvor: Seine Eingänge, Widgets und Ausgänge bleiben unverändert.

Das Anheften wird im Workflow gespeichert: Ein angeheftetes Element ist auch nach dem erneuten Öffnen des Workflows noch angeheftet.

## Wann Sie es einsetzen {#when-to-use-it}

- Eine Gruppe mit einem Klick fixieren, ohne den Umweg über ihr Kontextmenü.
- Einen großen Node wie den Mixer oder Speaker Diarization davor schützen, durch einen Klick verschoben zu werden, der seine Widgets
  verfehlt hat.
- Das Layout eines fertigen Workflows fixieren, bevor Sie ihn weitergeben.
- Eine Gruppe verschieben, ohne einige der Nodes darin mitzubewegen: Heften Sie diese Nodes zuerst an.

## Einschränkungen {#limits}

- Die Schaltfläche erscheint nur, wenn kein ausgewählter Node und keine ausgewählte Gruppe angeheftet ist. Bei einer Auswahl, die
  angeheftete und nicht angeheftete Elemente mischt, erscheint weder Pin noch Unpin: Der Befehl von ComfyUI würde einige davon anheften
  und die anderen lösen.
- Angeheftet werden nur Nodes und Gruppen. Andere ausgewählte Elemente, etwa Reroutes, bleiben unverändert.
- Die Menüs von ComfyUI bleiben, wie sie sind: Das Kontextmenü eines Nodes enthält **Pin** / **Unpin**, das einer Gruppe **Edit Group** →
  **Pin** / **Unpin**. Mit Nodes 2.0 zeigen neuere ComfyUI-Versionen im Kontextmenü einer Gruppe kein Pin: Die Schaltfläche in der
  Werkzeugleiste ist dann der direkte Weg.

## Ein- und Ausschalten {#turning-it-on-or-off}

*Settings > NexusTools > Canvas > Pin / Unpin*:

- **Enabled** (Standard): Die Schaltflächen Pin und Unpin werden angezeigt.
- **Disabled**: NexusTools zeigt keine Schaltfläche Pin oder Unpin. Bereits angeheftete Elemente bleiben angeheftet, und die Menüs von
  ComfyUI funktionieren weiterhin.

Die Änderung wirkt sofort, ohne ComfyUI neu zu starten.
