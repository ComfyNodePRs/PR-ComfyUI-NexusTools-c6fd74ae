# Cinematic FX catalogue {#cinematic-fx-catalogue}

Des traitements sonores prêts à l'emploi pour le film et la vidéo : radios et téléphones, pièces et lieux, distance et murs, voix de
créatures et de rêve, finition radio et pub. L'onglet **Presets** du [FX Loader](#doc/nodes/NexusTools_FxLoader) contient 131 presets
d'usine : 123 traitements simples et 8 combinaisons, classés par famille. Cliquez sur un preset pour l'ajouter à la fin de la chaîne,
puis ajustez-le à votre plan.

- **Survolez un preset** pour lire son info-bulle : son usage et ce que vous entendez, puis les effets qui le composent, dans l'ordre.
- **Recherche** : dans l'onglet **Presets**, tapez une partie du nom d'un preset ou de sa famille. Dans l'onglet **FX**, le nom d'un
  preset trouve les effets qu'il utilise (*Walkie-Talkie* affiche Device, Radio Events et Gain).

## Familles {#families}

| Famille | Presets |
| --- | --- |
| Device | Walkie-Talkie, CB Radio, Police Radio, Military Radio, Aircraft Radio, Vintage Telephone, Mobile Phone, Speakerphone, Intercom, Megaphone, PA System, AM Radio, FM Radio, Vintage TV, Television, Laptop, Hearing Aid, Helmet Comms, Gramophone |
| Transmission | Static, Crackle, Dropout, Signal Fading, Interference, Radio Tuning, Electrical Hum, Digital Glitch, Packet Loss, Codec Degradation, Clipping, Feedback, Bad Reception, Signal Lost |
| Radio Events | PTT Click, Squelch Burst, Squelch Tail, Roger Beep, Repeater Courtesy Tone, Custom Start and End, All Events Combined |
| Space | Recording Studio, Small Room, Living Room, Kitchen, Bathroom, Office, Corridor, Stairwell, Basement, Bunker, Warehouse, Theatre, Movie Theatre, Concert Hall, Hall, Church, Cathedral, Cave, Tunnel, Sewer, Parking Garage, Car Interior, Aircraft Cabin, Elevator, Forest, Open Field, City Street, Canyon, Canyon Echo, Underwater |
| Perspective | Close, Near, Distant, Very Distant, Behind Door, Behind Wall, Behind Glass, Next Room, Outside Vehicle, Inside Vehicle, Muffled, Through Mask, Through Helmet, Left Ear, Right Ear, Approaching, Moving Away, Doppler |
| Creative | Echo, Reverb, Reverse Reverb, Ghost, Demon, Robot, Android, Alien, Cyborg, Monster, Inner Voice, Dream, Memory, Hallucination, Telepathy, Double Voice, Anonymous, Slow Motion, Tinnitus, Hearing Loss |
| Processing | Clean Dialogue, Cinema Dialogue, Advertising, Movie Trailer, Documentary, Voice Over, Radio Announcer, News Broadcast, Street Interview, Podcast, ASMR, Vintage Recording, Early Talkies, Analog Tape, Vinyl |
| Combination | Police Radio in Office, Phone Call from Cathedral, Echo then Space, Walkie Bad Reception, Megaphone in Parking Garage, Demon in Cathedral, Behind Wall then Dream, Early Talkies Vinyl |

## Comment fonctionne un preset {#how-a-preset-works}

- Un preset ajoute ses effets à la chaîne dans l'ordre, sous la forme d'un groupe repliable marqué d'une ★ orange. Chaque effet y reste
  indépendant : vous pouvez le régler, le mettre sur **OFF**, le déplacer à l'intérieur du preset ou le supprimer, et (sauf Gain) lui
  donner un autre **Profile**. Dès que vous modifiez quoi que ce soit, la marque passe au rouge et le nom affiche **· Modified**.
- Les réglages des effets se font dans la zone **FX** de la tranche à laquelle le FX Loader est relié (une piste ou le Master d'un
  [Mixer](#doc/nodes/NexusTools_Mixer#eq-and-fx), ou une section d'un Voice Changer), où les effets d'un même preset sont encadrés
  ensemble.
- Un **Gain** en fin de preset ramène le résultat à peu près au volume de la voix d'origine. Modifiez-le ou supprimez-le librement.
- Les presets se combinent : ajoutez-en plusieurs, changez leur ordre, ou partez d'un preset de la famille **Combination**. Conservez
  le résultat avec **Save Chain** ([My Presets](#doc/nodes/NexusTools_FxLoader#save-chain-and-my-presets)).

## Durée et synchronisation {#duration-and-synchronization}

- Par défaut, la durée de l'audio ne change pas. Réverbérations, échos et sons de fin d'émission radio résonnent dans le silence qui
  suit, puis disparaissent en fondu là où l'audio se termine.
- **Extend** (sur Space, Echo et Radio Events) garde au contraire toute la queue : la piste ou le Master du Mixer, ou le Master du Voice
  Changer, s'allonge, en direct comme à l'exécution. Dans les sections New voice et Original voice d'un Voice Changer, la sortie propre
  à la section s'allonge, mais la voix envoyée à la conversion garde sa durée.
- Les presets qui ont un son de fin d'émission ont **Extend** activé : les sons de fin de la dernière émission s'entendent après la fin
  de l'audio.
- Le début de l'audio ne bouge jamais : l'audio et la vidéo restent synchronisés.

## Bon à savoir {#good-to-know}

- **Custom Start and End** demande vos propres sons : choisissez-les dans **Start File** et **End File**, dans son effet Radio Events.
- **Anonymous** est un déguisement vocal créatif, pas une anonymisation garantie.
- **Codec Degradation** imite une mauvaise ligne téléphonique numérique ; ce n'est pas un vrai codec.
