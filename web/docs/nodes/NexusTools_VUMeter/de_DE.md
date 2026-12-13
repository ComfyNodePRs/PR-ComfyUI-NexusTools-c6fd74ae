# VU Meter - NexusTools {#vu-meter-nexustools}

Verfolgen Sie den Pegel einer Mixer-Spur, eines Abschnitts des Voice Changer oder eines Masters auf einem klassischen analogen VU-Meter:
Ein Zeiger schlägt mit der Lautheit des Klangs aus, während er erklingt.

Verbinden Sie den Eingang `source` mit einem der **VU**-Ausgänge eines Mixer - NexusTools (`track_1_vu` … `track_10_vu` für eine Spur, `master_vu` für den Master) oder eines Voice Changer - NexusTools (`track_1_vu` für New voice, `track_2_vu` für Original voice, `master_vu`). Im Folgenden ist immer vom „Mixer" die Rede; ein Voice Changer funktioniert genauso. Das VU-Meter dient **nur der Anzeige**: Es nimmt kein Audio entgegen, speichert nichts und verändert den Klang nie. Es hat keinen Ausgang und wird deshalb bei einer Ausführung nie mit ausgeführt.

## Was angezeigt wird {#what-it-shows}

![Ein VU Meter in Ruhestellung, ohne verbundene VU-Quelle](asset/help/nodes/nexustools_vu-meter_01_main.webp)

- **Mono-Spur**: ein Zeigerinstrument.
- **Stereo-Spur oder der Master**: zwei Zeigerinstrumente, **L** und **R**. Der Master eines Mixers ist immer stereo. Der Master eines
  Voice Changers zeigt ein Zeigerinstrument, solange er Dual-Mono ist (dasselbe Signal auf beiden Kanälen), und **L** und **R**, sobald er stereo ist.

Unter den Instrumenten steht, welcher Kanalzug angezeigt wird (**Track 3**, **Master**). Ist nichts verbunden, steht dort
**No VU source connected**, und die Zeiger ruhen am linken Anschlag.

Ob eine Spur mono oder stereo ist, erfährt das VU-Meter, sobald der Mixer die Quelle dieser Spur kennt. Bis dahin (noch keine Quelle
oder eine Quelle, die erst bei der Ausführung feststeht) zeigt es ein Instrument.

## Wann sich die Zeiger bewegen {#when-it-moves}

Die Zeiger bewegen sich, während der Mixer diesen Kanalzug **abspielt**: bei der Wiedergabe des Masters oder bei der eigenen Wiedergabe
der Spur. Sie zeigen genau das, was die Pegelanzeige des Kanalzugs im Mixer anzeigt, und zwar an derselben Stelle: nach **Level**,
Regionen, EQ, FX und, bei einer Stereo-Spur, **Pan** des Kanalzugs. Stoppt der Mixer, fallen die Zeiger in die Ruhestellung zurück.

Mehrere VU-Meter können denselben VU-Ausgang gleichzeitig anzeigen. Sie bewegen sich gemeinsam und bremsen die Wiedergabe des Mixers
nicht aus.

Wie bei den Pegelanzeigen des Mixers bleiben die Zeiger stehen, solange der Browser-Tab im Hintergrund ist.

## Skala {#scale}

Die Skala reicht von **−20** bis **+3 VU**; der rote Bereich liegt zwischen **0 und +3**.

- **0 VU** entspricht einem gleichbleibenden Messton von **−18 dBFS** (Dezibel unter Vollaussteuerung, dem lautesten Pegel, den eine
  Datei aufnehmen kann). Das ist die europäische Rundfunk-Einmessung (EBU R68). Der Zeiger folgt dem mittleren Pegel des Kanalzugs (RMS),
  nicht seinen kurzen Spitzen.
- Wie bei einem mechanischen VU-Meter schlägt der Zeiger proportional zur Amplitude des Signals aus; deshalb rücken die Skalenstriche
  nach links hin enger zusammen.
- Über +3 VU bleibt der Zeiger knapp hinter dem Ende der Skala stehen.

Der Zeiger steigt und fällt gleich schnell: Nach einer plötzlichen Änderung legt er 99 % des Weges in 300 ms zurück. Geglättet wird nur
die Zeigerbewegung; die Pegel selbst sind die des Mixers.

## Größe {#size}

Sie können die Größe des Nodes frei ändern. Die Höhe folgt der Breite, sodass die Instrumente ihre Form behalten. Ein einzelnes
Mono-Instrument ist so groß wie eines von zweien und wird zentriert. Gespeichert wird nur die Größe des Nodes; nach dem Neuladen
starten die Zeiger in Ruhestellung.
