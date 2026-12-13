# Perspective {#perspective}

Der Effekt Perspective platziert den Klang in der Szene: nah am Mikrofon oder weit weg, hinter einer Tür, einer Wand oder einer Scheibe, durch eine Maske oder einen Helm, nur mit einem Ohr gehört, näher kommend, sich entfernend oder vorbeifahrend. Eine bewegte Quelle kann ihren Doppler-Effekt bekommen: Die Tonhöhe steigt, während sie näher kommt, und sinkt, während sie sich entfernt, wie bei einer vorbeifahrenden Sirene. Perspective verändert Pegel, Höhen, Bässe und Timing so, wie Entfernung und Hindernisse es tun; einen Raum fügt er nicht hinzu (keinen Hall).

Öffnen Sie im Node **FX Loader - NexusTools** in der Bibliothek den Tab **FX** (oder geben Sie den Namen ins Suchfeld ein) und klicken Sie auf **Perspective**: Der Effekt wird am Ende der **CHAIN** angefügt. Sie können auch ein Werks-Preset hinzufügen, das ihn verwendet (Tab **Presets**, siehe [Katalog](#doc/guides/fx_catalogue)). Seine Einstellungen finden Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist: eine Spur oder der Master des [Mixer](#doc/nodes/NexusTools_Mixer) oder ein Kanalzug des [Voice Changer](#doc/nodes/NexusTools_VoiceChanger). Sie hören jede Änderung live, während Sie die Regler bewegen. Das **?** in seiner Zeile im Tab FX und das **?** ganz rechts in der Tab-Leiste des FX-Bereichs öffnen diese Seite.

## Wann Sie ihn einsetzen {#when-to-use-it}

- Eine Figur im Off, auf der anderen Straßenseite oder hinten im Set: **Distance** mit **Level** und **Air** macht sie leiser und dumpfer, „weiter weg".
- Eine Stimme im Nebenraum, hinter einer Tür oder einem Fenster, außerhalb eines Autos: die Okklusionsregler (Okklusion: ein Hindernis zwischen Quelle und Zuhörer; **Occl. LP**, **Occl. Loss**, die Resonanz).
- Eine Stimme durch eine Gasmaske, einen Raumanzughelm oder unter einer Decke: eine leichte Okklusion mit einer Resonanz.
- Eine nahe, intime Stimme (Voice-over, ASMR, Podcast): **Proximity** fügt die Bässe eines Mikrofons hinzu, das aus nächster Nähe besprochen wird.
- Ein Auto, eine Drohne oder eine Figur, die näher kommt, sich entfernt oder vorbeikommt: **Motion** mit **Doppler**.
- Ein Gedanke oder ein Funkgerät, das nur mit einem Ohr zu hören ist, auf einer Stereospur: **Ear**.
- Nicht für den Raum um den Klang (Reflexionen, Nachhall): Dafür gibt es den Effekt [Space](#doc/guides/space); setzen Sie ihn hinter Perspective, um eine entfernte Stimme in einem Saal zu erhalten. Nicht für den Klang eines Telefons oder Funkgeräts: Dafür gibt es den Effekt [Device](#doc/guides/device). Nicht für allgemeine Klangformung: Dafür gibt es den Effekt [Tone](#doc/guides/tone). Nicht für die Platzierung einer Monospur zwischen links und rechts: Verwenden Sie den Regler **Pan** der Spur im [Mixer](#doc/nodes/NexusTools_Mixer).

## Einstellungen {#settings}

Im FX-Bereich von Mixer und Voice Changer zeigt **Simple** die wichtigsten Einstellungen (**Motion**, **Distance**, **From**, **To**, **Start**, **Duration**, **Air**, **Occl. LP**, **Occl. Loss**), **Advanced** zeigt alle. Eine ausgeblendete Einstellung behält ihren Wert und wirkt weiter (siehe [FX-Regler](#doc/nodes/NexusTools_Mixer#fx-controls)).

- **Profile**: **Default**, dann die Einstellungen der Werks-Presets, nach ihnen benannt: **Close**, **Near**, **Distant**, **Very Distant**, **Behind Door**, **Behind Wall**, **Behind Glass**, **Next Room**, **Outside Vehicle**, **Inside Vehicle**, **Muffled**, **Through Mask**, **Through Helmet**, **Left Ear**, **Right Ear**, **Approaching**, **Moving Away**, **Doppler**, **Tinnitus**, **Voice Over**, **Radio Announcer**, **Podcast**; danach Ihre eigenen gespeicherten Presets. Sobald Sie einen Regler bewegen, wird das Profil als geändert angezeigt (zum Beispiel „Behind Door · Modified" oder „Custom"). **Save Profile** / **Load Profile**: siehe [FX-Presets](#doc/nodes/NexusTools_Mixer#fx-presets).
- **Motion** (Standard **Static**): **Static**: Die Quelle bleibt auf **Distance**. **Approaching**: Sie bewegt sich von **From** nach **To**. **Moving Away**: von **To** nach **From**. **Pass-By**: Sie kommt am Zuhörer vorbei: auf **From**, wenn die Bewegung beginnt und endet, auf **To** (dem nächsten Punkt) in der Mitte.
- **Distance** (bei Static angezeigt; 0,05 bis 500 m; Standard 5 m): wie weit die Quelle entfernt ist. **Höher**: leiser (über **Level**) und dumpfer (über **Air**). **Niedriger**: lauter und heller; näher als **Ref.** wird der Klang lauter als das Original.
- **From** (bei einer Bewegung angezeigt; 0,5 bis 500 m; Standard 20 m): bei Approaching / Moving Away die große Entfernung; bei Pass-By die Entfernung an beiden Enden.
- **To** (bei einer Bewegung angezeigt; 0,5 bis 500 m; Standard 1,5 m): bei Approaching / Moving Away die kleine Entfernung; bei Pass-By die kürzeste Entfernung.
- **Start** (bei einer Bewegung angezeigt; 0 bis 600 s; Standard 0,5 s): wann die Bewegung beginnt, in Sekunden auf der Timeline. Approaching / Moving Away: Davor wartet die Quelle auf ihrer ersten Entfernung. Pass-By: Die Quelle bewegt sich die ganze Zeit mit gleichmäßiger Geschwindigkeit und ist bei **Start** auf **From**.
- **Duration** (bei einer Bewegung angezeigt; 0,1 bis 600 s; Standard 4 s): wie lange die Bewegung dauert. Approaching und Moving Away beschleunigen und bremsen weich, danach bleibt die Quelle auf ihrer letzten Entfernung; Pass-By entfernt sich danach weiter. **Niedriger**: eine schnellere Bewegung, ein stärkerer Doppler-Effekt.
- **Doppler** (bei einer Bewegung angezeigt; 0 bis 100 %; Standard 100 %): wie stark sich die Tonhöhe einer bewegten Quelle ändert. **100 %**: der echte Effekt, mit einer Schallgeschwindigkeit von 343 m/s. **Niedriger**: eine kleinere Tonhöhenänderung. **0 %**: keine.
- **Ref.** (Reference distance, Bezugsentfernung; 0,1 bis 10 m; Standard 1 m): die Entfernung, bei der der Klang seinen eigenen Pegel behält und ab der **Air** ihn dumpfer macht.
- **Level** (Level Follow; 0 bis 100 %; Standard 100 %): wie stark der Pegel der Entfernung folgt. **100 %**: die natürliche Regel, -6 dB bei jeder Verdopplung der Entfernung über **Ref.** hinaus (5 m bei 1 m Ref.: etwa -14 dB). **Niedriger**: ein sanfterer Abfall. **0 %**: Der Pegel bleibt, nur Klang und Timing ändern sich.
- **Air** (Off / On; Standard On): die Höhen, die die Luft über eine Entfernung schluckt. Die Frequenzen oberhalb von etwa 5 kHz werden um 0,08 dB pro Meter über **Ref.** hinaus abgesenkt, höchstens um 24 dB. Aus der Nähe kaum merklich, ab 50 bis 100 m deutlich dumpfer.
- **Proximity** (-12 bis +12 dB; Standard 0 dB): die zusätzlichen Bässe, die ein Mikrofon ganz nah am Mund aufnimmt (Nahbesprechungseffekt): hebt die Frequenzen unterhalb von etwa 120 Hz an oder senkt sie ab. **Höher**: wärmer, voller, „direkt am Mikro". **Niedriger**: dünner, wie von einem entfernten oder kleinen Mikrofon. Der Regler folgt **Distance** nicht: Stellen Sie ihn selbst ein.
- **Occl. LP** (Occlusion Low-Pass; 0 bis 20000 Hz; Standard Off): die höchste Frequenz, die noch durch das Hindernis (Tür, Wand, Maske) dringt; alles darüber wird abgeschnitten. **Off** bei 0. **Niedriger**: gedämpfter (eine Wand um 400 Hz, eine Tür um 900 Hz, eine Scheibe um 3500 Hz). **Höher**: ein leichteres Hindernis.
- **Occl. Slope** (Occlusion Slope; aktiv, wenn **Occl. LP** eingeschaltet ist; **12 dB/oct** oder **24 dB/oct**; Standard 12 dB/oct): wie steil die Höhen oberhalb von **Occl. LP** abgeschnitten werden. **24 dB/oct**: ein dickes, massives Hindernis. **12 dB/oct**: weicher, natürlicher für Glas oder Stoff.
- **Occl. Loss** (Occlusion Loss; 0 bis 60 dB; Standard 0 dB): der Pegel, der durch das Hindernis verloren geht, unabhängig von **Occl. LP**.
- **Res. Freq** (Resonance Frequency; 0 bis 8000 Hz; Standard Off): die Tonhöhe der Eigenresonanz des Hindernisses, der Ton, auf dem es mitschwingt (das Dröhnen einer Tür, das Klingen eines Helms). **Off** bei 0.
- **Res. Gain** (Resonance Gain; aktiv, wenn **Res. Freq** eingeschaltet ist; -12 bis +18 dB; Standard 0 dB): Anhebung oder Absenkung der Resonanz. Bei 0 dB bewirkt die Resonanz nichts.
- **Res. Q** (Resonance Q; aktiv, wenn **Res. Freq** eingeschaltet ist; 0,3 bis 10; Standard 1,5): wie schmal die Resonanz ist. **Höher**: ein schmaler, klingelnder Ton. **Niedriger**: eine breite Färbung.
- **Ear** (**Both**, **Left** oder **Right**; Standard **Both**): mit einem Ohr gehört, auf einer Stereospur: Das andere Ohr bekommt den Klang dumpfer, 7 dB leiser und 0,65 ms später (der Schatten des Kopfes). Eine Monospur bleibt mono: Platzieren Sie sie mit ihrem Regler **Pan**.

## Wie die Einstellungen zusammenwirken {#how-the-settings-work-together}

- Innerhalb des Effekts ist die Reihenfolge: das Hindernis (**Occl. LP**, die Resonanz, **Occl. Loss**), dann **Proximity**, dann die Entfernung (**Air**, die Doppler-Verzögerung, **Level**), dann **Ear**.
- **Distance** (oder bei einer Bewegung die sich ändernde Entfernung) steuert **Level** und **Air**, beide ab **Ref.** gemessen. Mit **Level** auf 0 % und **Air** auf Off bewirkt **Distance** bei einer unbewegten Quelle nichts.
- In den Hindernis-Presets (**Behind Door** ... **Through Helmet**) ist **Distance** gleich **Ref.** (1 m): Die Pegeländerung kommt nur von **Occl. Loss**. Die Entfernungs-Presets ändern den Pegel absichtlich (eine entfernte Stimme ist leiser); die Presets für nahe Stimmen (**Close**, **Voice Over**, **Radio Announcer**, **Podcast**) behalten ihn mit **Level** auf 0 % und **Air** auf Off.
- **Default** ist eine Quelle in 5 m Entfernung mit **Level** auf 100 %: Wenn Sie Perspective hinzufügen, wird der Klang etwa 14 dB leiser. Ziehen Sie die Spur hoch oder stellen Sie **Level** niedriger, um das auszugleichen.
- Bei einer Bewegung lässt **Doppler** den Klang umso später ankommen, je weiter die Quelle von ihrem nächsten Punkt entfernt ist (bei 100 % etwa 1 s pro 343 m), wie in der Wirklichkeit: Die Tonhöhenänderung entsteht aus dieser sich ändernden Verzögerung.
- **Pass-By** auf einer Stereospur führt die Quelle beim Vorbeifahren außerdem von links nach rechts.

## Filmische Anwendungen {#cinematic-uses}

- Stimme im Off: **Distant** (8 m, **Level** 50 %) oder **Very Distant** (30 m); fügen Sie danach [Space](#doc/guides/space) für den Raum hinzu.
- Streit im Nebenraum: **Behind Wall** (**Occl. LP** 400 Hz, 24 dB/oct, **Occl. Loss** 14 dB, eine Resonanz bei 120 Hz) oder **Next Room** (1500 Hz, 6 dB).
- Jemand klopft an die Tür und spricht: **Behind Door** (900 Hz, 24 dB/oct, 8 dB, eine Resonanz bei 250 Hz).
- Ein Schaufenster oder die Scheibe eines Regieraums: **Behind Glass** (3500 Hz, 12 dB/oct, 10 dB, ein schmales Klingen bei 2200 Hz).
- Im oder vor dem Auto: **Inside Vehicle**, **Outside Vehicle**.
- Gasmaske oder Astronaut: **Through Mask** (eine leichte Absenkung ab 4500 Hz), **Through Helmet** (2500 Hz mit einer Resonanz bei 650 Hz und +8 dB); kombinieren Sie ihn für den Funk mit einem Device.
- Sprechertext oder Podcast: **Voice Over**, **Radio Announcer**, **Podcast** (0,3 m, **Proximity** +2 bis +5 dB, Pegel bleibt).
- Ein vorbeifahrendes Auto: **Doppler** (Pass-By von 30 m auf 3 m in 4,6 s); **Approaching** und **Moving Away** (25 m auf 1,5 m in 4,2 s) für eine Ankunft oder Abfahrt. Stellen Sie **Start** auf den passenden Moment der Szene.
- Ein Pfeifen im Ohr nach einer Explosion: Das Preset **Tinnitus** (Familie Creative) nutzt die Dämpfung von Perspective.

## Einschränkungen {#limitations}

- Perspective ist keine Raumsimulation und kein 3D-Panner: keine Reflexionen, keine Höhe, kein Vorne oder Hinten. Verwenden Sie [Space](#doc/guides/space) für den Raum.
- **Ear** und die Stereobewegung von Pass-By funktionieren nur auf Stereospuren; eine Monospur bleibt mono.
- Mit eingeschaltetem **Doppler** kommt der Klang verspätet an, solange die Quelle weit weg ist (bis etwa 1,5 s bei 500 m): Der Anfang eines Approaching-Klangs kommt spät, und das Ende eines Moving-Away- oder Pass-By-Klangs reicht über das Ende des Audios hinaus. Perspective hat kein **Extend**: Dieser Teil wird am Ende ausgeblendet, es sei denn, ein anderer Effekt derselben Kette mit eingeschaltetem **Extend** (auf einer Mixer-Spur oder dem Master) behält den Ausklang.
