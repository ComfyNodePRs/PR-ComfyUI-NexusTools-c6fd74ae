# Is Group Active - NexusTools {#is-group-active-nexustools}

Prüft, ob die von Ihnen gewählten Gruppen eingeschaltet sind, und sendet die Antwort, `status` (einen BOOLEAN: TRUE oder FALSE), an jeden Node, der einen BOOLEAN annimmt.

So machen Sie einen Teil des Workflows von einer Gruppe abhängig: Schalten Sie die Gruppe ein oder aus, stellen Sie den Workflow in die Warteschlange, und die Nodes, die `status` lesen, richten sich danach.

Der Node **liest** die Gruppen nur. Er schaltet nie eine Gruppe oder einen Node stumm, auf Bypass oder aktiv und verschiebt nie einen Node
in eine Gruppe hinein oder aus ihr heraus. Ein Klick auf eine Gruppe im Node wählt nur aus, welche Gruppe er **beobachtet**. Um eine
Gruppe ein- oder auszuschalten, verwenden Sie die Befehle von ComfyUI selbst (das Menü der Gruppe oder die Tastenkürzel für Mute / Bypass
auf ihren Nodes); der Node meldet dann den neuen Zustand.

## Aktiv {#active}

Eine Gruppe ist **aktiv**, wenn mindestens ein Node in ihr weder stummgeschaltet (**Never**) noch überbrückt (**Bypass**) ist. Ein Node
gilt als Teil einer Gruppe, wenn sein Mittelpunkt in der Gruppe liegt; das ist dieselbe Regel, die ComfyUI verwendet. Der Node Is Group
Active zählt sich selbst nie mit.

| Nodes in der Gruppe | Gruppe |
| --- | --- |
| alle Always | aktiv |
| alle Never | inaktiv |
| alle Bypass | inaktiv |
| Always + Never oder Always + Bypass | aktiv |
| keine (leere Gruppe) | inaktiv |

`status` ist TRUE, wenn **jede** beobachtete Gruppe aktiv ist, und FALSE, sobald eine von ihnen es nicht ist. Gelesen wird der Wert, wenn
der Workflow in die Warteschlange gestellt wird: Ändern Sie den Modus einer Gruppe, stellen Sie den Workflow erneut in die Warteschlange,
und `status` folgt. Eine leere Gruppe ist einfach inaktiv, nie ein Fehler.

## Die Gruppen-Schaltflächen {#the-group-buttons}

![Is Group Active mit zwei Gruppen, beide inaktiv, mit Selection status FALSE](asset/help/nodes/nexustools_is_group_active_01_main.webp)

Jede Schaltfläche steht für eine Gruppe. Sie zeigt den Titel der Gruppe, ein Kontrollkästchen und eine Umrandung, wenn die Gruppe
**beobachtet** wird, sowie ihren aktuellen Zustand (**active** / **inactive**). Die Farbe der Schaltfläche ist reine Gestaltung (siehe
[Darstellung](#appearance)); den Zustand zeigt sie nie.

Die Zeile unter den Schaltflächen, **Selection status → TRUE** oder **FALSE**, ist der Wert, den `status` senden wird, wenn Sie den
Workflow jetzt in die Warteschlange stellen, Inverse eingerechnet. Ist Inverse eingeschaltet, endet die Zeile mit **(Inverse)**.

Der Node verfolgt eine Gruppe über ihre interne ID, nicht über ihren Titel. Wenn Sie eine Gruppe umbenennen oder ihre Farbe ändern, bleibt
sie beobachtet; zwei Gruppen mit demselben Titel sind zwei getrennte Schaltflächen, und eine gelöschte Gruppe verschwindet einfach aus dem
Node.

Aufgelistet werden nur die Gruppen des Graphen, in dem der Node liegt: der Haupt-Workflow oder der Subgraph, der den Node enthält. Gruppen
anderer Workflow-Tabs werden nie gelesen.

## Einstellungen {#settings}

Das **⚙** des Nodes öffnet sein Einstellungsfenster. Die Bedienelemente wirken auf zwei Arten:

- **Groups** (All / Pick) und die Kästchen von Pick wirken **sofort**: Die Liste des Nodes ändert sich unmittelbar, ohne Save, und beim
  Schließen des Fensters bleiben sie erhalten.
- **Selection**, **Inverse**, **Color mode** und **Custom color** warten auf **Save**. Bis dahin behalten der Node und die nächste
  Ausführung die gespeicherten Werte, und beim Schließen des Fensters (×, Escape) werden die Änderungen verworfen. Die Farben sind als
  Vorschau an den Schaltflächen des Nodes zu sehen, solange das Fenster geöffnet ist.

**Save as default** speichert den Node und macht dann Groups, Selection, Inverse, Color mode und Custom color zu den Startwerten jedes
neuen Nodes Is Group Active. Die ausgewählten oder beobachteten Gruppen sind nie Standardwerte: Sie gehören zu einem einzelnen Workflow.
**Reset** zeigt Ihre gespeicherten Standardwerte, **Factory reset** die Werkseinstellungen, nur für Selection, Inverse und die Farben
(Groups bleibt unverändert); mit Save übernehmen Sie sie.

### Gruppen {#groups}

- **All** (Werkseinstellung): Jede Gruppe des Workflows wird aufgelistet; eine neue Gruppe erscheint, eine gelöschte verschwindet.
- **Pick**: Nur die im Fenster angehakten Gruppen werden aufgelistet. Ist keine angehakt, listet der Node nichts auf, und `status` ist
  FALSE.

### Auswahl {#selection}

- **Free**: Beliebig viele Gruppen können beobachtet werden. `status` ist nur dann TRUE, wenn **alle** aktiv sind.
- **Only one at a time** (Werkseinstellung): höchstens eine Gruppe. Ein Klick auf eine andere Gruppe verlegt die Auswahl dorthin, ein
  Klick auf die beobachtete hebt die Auswahl ganz auf.
- **Always keep one on**: genau eine Gruppe, solange der Node überhaupt eine auflistet. Ein Klick auf die beobachtete Gruppe behält sie
  bei; wird sie gelöscht, wird die erste aufgelistete Gruppe beobachtet.

### Ausgabe {#output}

**Inverse** kehrt die Antwort um, nachdem die beobachteten Gruppen zusammengefasst wurden: Sind alle aktiv, ergibt sich FALSE, andernfalls
TRUE. Wird nichts beobachtet (keine Gruppe gewählt oder die gewählte Gruppe gelöscht), ist `status` **immer FALSE**, mit oder ohne
Inverse.

### Darstellung {#appearance}

- **Color mode**:
  - **NexusTools**: Jede Schaltfläche erhält die **NexusTools Default Color** (Settings › NexusTools) und folgt ihr.
  - **Group colors**: Jede Schaltfläche erhält die ComfyUI-Farbe ihrer Gruppe und folgt ihr live.
  - **Custom**: Jede Schaltfläche erhält die **Custom color**.
- **Custom color**: die Farbe, die Custom verwendet. Wenn Sie eine Farbe auswählen, wechselt Color mode auf Custom.

Ein neuer Node ohne gespeicherten Standardwert und **Factory reset** verwenden den Color mode NexusTools, mit der aktuellen NexusTools
Default Color als Custom color. Der Text bleibt auf hellen wie dunklen Farben lesbar, und beobachtete Gruppen bleiben umrandet.

![Das Einstellungsfenster von Is Group Active: Groups, Selection, Output und Appearance](asset/help/nodes/nexustools_is_group_active_02_settings.webp)

## Ältere Workflows {#older-workflows}

Der Node setzt seinen internen Wert `active` selbst; er hat keinen Socket dafür. Ein Workflow, der mit einer älteren Version erstellt
wurde, kann noch eine Verbindung an `active` haben. Diese Verbindung bleibt erhalten und hat Vorrang vor dem Zustand der Gruppen; beim
Öffnen des Workflows weist eine Warnung darauf hin. Entfernen Sie die Verbindung, damit der Node die Gruppen wieder liest. Dasselbe gilt für
Is Active Group Switch.
