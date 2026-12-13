# Cinematic-FX-Katalog {#cinematic-fx-catalogue}

Fertige Klangbearbeitungen für Film und Video: Funkgeräte und Telefone, Räume und Orte, Entfernung und Wände, Kreaturen- und Traumstimmen,
Broadcast-Feinschliff. Der Tab **Presets** des Nodes [FX Loader](#doc/nodes/NexusTools_FxLoader) enthält 131 Werks-Presets: 123 einzelne
Bearbeitungen und 8 Kombinationen, nach Familien sortiert. Ein Klick auf ein Preset fügt es am Ende der Kette an; danach passen Sie es an
Ihre Szene an.

- **Fahren Sie mit der Maus über ein Preset**, um seinen Tooltip zu lesen: wofür es gedacht ist und was Sie hören, danach die Effekte, aus
  denen es besteht, in ihrer Reihenfolge.
- **Suche**: Geben Sie im Tab **Presets** einen Teil des Preset-Namens oder seiner Familie ein. Im Tab **FX** findet der Name eines Presets
  die Effekte, die es verwendet (*Walkie-Talkie* listet Device, Radio Events und Gain auf).

## Familien {#families}

| Familie | Presets |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## So funktioniert ein Preset {#how-a-preset-works}

- Ein Preset fügt seine Effekte der Reihe nach in die Kette ein, als eine einklappbare Gruppe mit einem orangen ★. Jeder Effekt darin
  bleibt eigenständig: Sie können ihn einstellen, auf **OFF** schalten, innerhalb des Presets verschieben oder entfernen und ihm (außer
  Gain) ein anderes **Profile** geben. Sobald Sie etwas ändern, wird die Markierung rot und der Name zeigt **· Modified**.
- Die Einstellungen der Effekte bearbeiten Sie im Bereich **FX** des Kanalzugs, an den der FX Loader angeschlossen ist (eine Spur oder der
  Master im [Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx) oder ein Abschnitt im Voice Changer). Dort sind die Effekte eines Presets
  gemeinsam eingerahmt.
- Der Effekt **Gain** am Ende eines Presets bringt das Ergebnis wieder ungefähr auf die Lautheit der ursprünglichen Sprache. Ändern oder
  entfernen Sie ihn nach Belieben.
- Presets lassen sich kombinieren: Fügen Sie mehrere hinzu, ordnen Sie sie um oder beginnen Sie mit einem Preset der Familie
  **Combination**. Speichern Sie das Ergebnis mit **Save Chain** ([My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Dauer und Synchronisation {#duration-and-synchronization}

- Standardmäßig ändert sich die Länge des Audios nicht. Hall, Echos und die Endgeräusche des Funks klingen in die nachfolgende Stille aus
  und werden dort ausgeblendet, wo das Audio endet.
- Die Option **Extend** (in Space, Echo und Radio Events) behält stattdessen den ganzen Ausklang: Die Mixer-Spur bzw. der Master oder der
  Master des Voice Changer wird länger, live wie in der Ausführung. In den Abschnitten New voice und Original voice eines Voice Changer wird
  der eigene Ausgang des Abschnitts länger, die an die Umwandlung gesendete Stimme behält aber ihre Länge.
- Die Presets mit einem Funk-Endgeräusch haben **Extend** eingeschaltet, damit die Endgeräusche der letzten Übertragung nach dem Audio zu
  hören sind.
- Der Anfang des Audios verschiebt sich nie: Bild und Ton bleiben synchron.

## Gut zu wissen {#good-to-know}

- Das Preset **Custom Start and End** braucht Ihre eigenen Klänge: Wählen Sie sie in seinem Effekt Radio Events als **Start File** und
  **End File** aus.
- Das Preset **Anonymous** ist eine kreative Stimmverfremdung, keine garantierte Anonymisierung.
- Das Preset **Codec Degradation** ahmt eine schlechte digitale Telefonverbindung nach; es ist kein echter Codec.
