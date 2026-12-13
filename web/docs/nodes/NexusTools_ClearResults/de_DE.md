# Clear Results - NexusTools {#clear-results-nexustools}

Löscht alle Ergebnisse, die die NexusTools-Nodes des angezeigten Workflows zeigen, damit der nächste Run sie neu berechnet: eine neue
Diarisierung, eine neue Stimmkonvertierung, ein neuer Mix. Verwende ihn, wenn ein angezeigtes Ergebnis aus einem früheren Run stammt
und du neu beginnen willst, ohne eine Einstellung zu ändern.

Der Node hat weder Eingang noch Ausgang und läuft nie mit dem Workflow. Platziere ihn irgendwo im Workflow und klicke auf
**CLEAR ALL RESULTS**. Nichts wird in die Warteschlange gestellt: starte den Workflow selbst, wenn du bereit bist.

## Was gelöscht wird {#what-is-cleared}

Für jeden NexusTools-Node des Workflows, Subgraphen eingeschlossen:

- **Speaker Diarization**: seine angezeigten Regionen, seine Continue- und Regenerate-Checkpoints. Regenerate und Continue warten auf den nächsten Run.
- **Voice Changer**: seine Konvertierung, ein noch nicht geliefertes Generate, sein wartendes Ergebnis.
- **Mixer**: sein Mix und was seine Spuren von einem Run zeigen.
- **Preview Audio**, **Save Audio**, **Save Video**: das letzte Ergebnis des Players. Save Video vergisst auch, welche Datei es gespeichert hat.
- **Video Compare**: das Paar A / B und seine pausierte Sitzung im Speicher.
- Alle wartenden Pause-, Continue- und **Last Run**-Zustände sowie die in diesem Browser für ein Neuladen der Seite gemerkten Ergebnisse.

## Was erhalten bleibt {#what-is-kept}

Verbindungen, Widget-Werte, Quellen und ihre Vorschauen, Regionen, Manual-Bearbeitungen des Speakers, EQ, FX, Hüllkurven, Presets,
Pegel, Panorama, Geschwindigkeit, Tonhöhe, Mute, Solo, Pause | Pass, Auto | Manual, Farben und Einstellungen der Nodes, geladene
Modelle, der Cache von Regions Assembler und alle im output-Ordner gespeicherten Dateien. Andere Workflows behalten ihre Ergebnisse.

## Wann er ablehnt {#when-it-refuses}

- **Ein Workflow läuft oder steht in der Warteschlange**: warte, bis die Warteschlange leer ist, und lösche dann.
- **Derselbe Workflow ist in einem anderen Tab geöffnet**: beide Tabs teilen sich seine Ergebnisse. Schließe einen davon und lösche dann.

Die Zeile unter der Schaltfläche sagt, was passiert ist. Kann der Server die Ergebnisse nicht löschen, ändert sich auf dem Bildschirm
nichts: versuche es erneut. Eine Checkpoint-Datei, die nicht sofort gelöscht werden kann, wird beim nächsten Run dieses Speakers gelöscht.
