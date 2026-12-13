# Is Active Group Switch - NexusTools {#is-active-group-switch-nexustools}

Wählt zwischen zwei Eingängen, je nachdem, ob die von Ihnen gewählten Gruppen eingeschaltet sind: `input_A`, wenn sie aktiv sind, `input_B`, wenn nicht.

So wechseln Sie zwischen zwei Bildern, Modellen, Texten oder beliebigen anderen Werten, indem Sie eine Gruppe ein- oder ausschalten. Der gewählte Wert kommt genau so heraus, wie er hereinkam: Nichts wird umgewandelt oder kopiert.

Die Gruppen werden genau wie beim Node [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) gewählt und gelesen: dieselben Schaltflächen, dieselben ⚙-
Einstellungen (Groups, Selection, Output, Appearance) und dieselbe Regel für **active**. Die Zeile unter den Schaltflächen zeigt die Antwort und den
Eingang, der ausgegeben wird, wenn Sie den Workflow jetzt in die Warteschlange stellen, zum Beispiel **Selection status → TRUE → output input_A**; ist Inverse eingeschaltet, folgt **(Inverse)** auf TRUE oder FALSE. Eine Verbindung
am internen Eingang `active` aus einem älteren Workflow wird wie beim Node Is Group Active behandelt.

![Is Active Group Switch mit input_A, input_B und seinen Gruppen-Schaltflächen: Selection status FALSE, output input_B](asset/help/nodes/nexustools_is_group_active_switch_01.webp)

![Das Einstellungsfenster von Is Active Group Switch, identisch mit dem von Is Group Active](asset/help/nodes/nexustools_is_group_active_switch_02_settings.webp)

## Nur der gewählte Eingang wird ausgeführt {#only-the-chosen-input-runs}

Die Antwort wird gelesen, wenn der Workflow in die Warteschlange gestellt wird. Danach wird nur der gewählte Eingang ausgewertet: Ist es `input_A`, werden die Nodes, die
`input_B` speisen, für diesen Switch nicht ausgeführt, und umgekehrt. Ändern Sie den Zustand einer Gruppe und stellen Sie den Workflow erneut in die Warteschlange: Der Switch folgt, und der
andere Zweig wird ausgeführt (oder kommt aus dem Cache von ComfyUI, falls er schon einmal ausgeführt wurde).

Zwei Fälle liegen außerhalb der Kontrolle des Switch: Ein Node des nicht gewählten Zweigs wird trotzdem ausgeführt, wenn etwas anderes ihn benötigt (ein anderer Ausgang oder ein Node, den beide
Zweige gemeinsam nutzen), und ein Ergebnis, das ComfyUI bereits im Cache hat, wird wiederverwendet.

## Eingänge {#inputs}

- `input_A`, `input_B`: beliebiger Typ. Sobald einer verbunden ist, übernehmen der andere und `output` dessen Typ.
- Beide dürfen unverbunden bleiben oder aus einer stummgeschalteten Gruppe kommen: Nur der gewählte muss den Switch erreichen. Fehlt der gewählte, bricht die Ausführung
  mit einem Fehler ab, der ihn nennt, statt nichts zu senden.
