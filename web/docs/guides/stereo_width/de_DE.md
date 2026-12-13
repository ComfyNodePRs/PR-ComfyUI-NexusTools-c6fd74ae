# Stereo Width {#stereo-width}

Der Effekt Stereo Width macht ein Stereosignal schmaler oder breiter. Er zerlegt das Signal in das, was beide Seiten gemeinsam haben
(die Mitte), und das, was sich zwischen ihnen unterscheidet (die Seiten), und hebt oder senkt nur die Seiten: von Mono (derselbe Klang
aus beiden Lautsprechern) über das Original bis zu einem breiteren, offeneren Klang.

Öffnen Sie in einem [FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) in der Bibliothek den Tab **FX** (oder geben Sie den Namen
ins Suchfeld ein) und klicken Sie auf **Stereo Width**: Der Effekt wird am Ende der **CHAIN** angefügt. Kein Werks-Preset des
[Katalogs](#doc/guides/fx_catalogue) verwendet ihn. Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader
angeschlossen ist, im [Mixer](#doc/nodes/NexusTools_Mixer) oder im [Voice Changer](#doc/nodes/NexusTools_VoiceChanger): ein eigener Tab,
darunter sein Regler. Jede Änderung hören Sie sofort. Das **?** am Ende seiner Zeile im Tab **FX** und das **?** ganz rechts in der
Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Atmo, Musik oder einen Stereohall breiter machen, sodass sie eine Stimme in der Mitte umhüllen.
- Ein zu breites oder zu unruhiges Stereosignal schmaler machen oder ganz auf Mono zusammenlegen (ein Telefon, ein Radio, ein Klang, der
  von einem einzigen Ort kommt).
- Prüfen, wie ein Mix in Mono klingt (0 %).
- Nicht, um einen Klang nach links oder rechts zu verschieben: Dafür gibt es den Regler **Pan** des Kanalzugs im
  [Mixer](#doc/nodes/NexusTools_Mixer). Nicht, um aus einer Monostimme Stereo zu machen: Eine Monospur bleibt unverändert.

## Einstellungen {#settings}

![Der Tab Stereo Width im FX-Bereich eines Mixer-Kanalzugs, Profil Natural](<asset/help/nodes/nexustools_fx_stereo width_01_main.webp>)

- **Profile**: die Werksprofile **Mono**, **Natural** (Standard) und **Wide**, danach Ihre eigenen gespeicherten Presets. Sobald Sie den
  Regler bewegen, erscheint „\<name\> · Modified" (oder **Custom**). **Save Profile** speichert den aktuellen Wert in der Profilliste
  oder in einer Datei; **Load Profile** lädt eine solche Datei ([FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Width** (0 bis 200 %, in Schritten von 1 %; Standard 100 %): **0 %** ist Mono, **100 %** lässt das Signal unverändert, über 100 %
  werden die Seiten lauter (200 % verdoppelt sie). **Höher**: breiter und offener, aber weniger kompakt in der Mitte. **Niedriger**:
  schmaler und fokussierter. 120 bis 150 % verbreitern eine Atmo, ohne dass sie hohl klingt.

| Profil | Width |
|---|---|
| Mono | 0 % |
| Natural | 100 % |
| Wide | 140 % |

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Was auf beiden Seiten gleich ist, etwa eine Stimme in der Mitte, bleibt bei jeder Width unverändert.
- Steht er in der Kette nach einem Stereohall oder -echo, verbreitert oder verschmälert er auch deren Ausklang.

## Filmische Anwendungen {#cinematic-uses}

- Eine breitere Stadt-, Wald- oder Publikumsatmo hinter dem Dialog: **Wide** (140 %) auf der Atmo-Spur, die Stimme bleibt, wie sie ist.
- Eine Erinnerungs- oder Traumszene, die sich öffnet: eine hohe Width auf der Musik oder dem Hall, die Stimme in der Mitte.
- Ein Klang aus einem einzelnen Lautsprecher (ein Radio im Raum, ein Telefon): **Mono** vor dem Geräte-Effekt.

## Einschränkungen {#limitations}

- Bei mehr als zwei Kanälen werden nur die ersten beiden (links und rechts) bearbeitet; die übrigen bleiben unverändert.
- Das Verbreitern kann die Spitzen lauter machen, sogar über 0 dBFS (den höchsten Pegel, den digitales Audio darstellen kann), und der
  Pegel wird nie automatisch korrigiert: Setzen Sie einen [Limiter](#doc/guides/limiter) dahinter, wenn das Ergebnis in die Nähe
  dieses Pegels kommt.
- Eine sehr breite Einstellung kann hohl klingen, und der Mix verändert sich dann stärker, wenn er in Mono abgehört wird (etwa über
  einen Handylautsprecher): Die zusätzliche Breite verschwindet.
- Er fügt keine Verzögerung hinzu; die Ausführung liefert, was Sie live gehört haben.
