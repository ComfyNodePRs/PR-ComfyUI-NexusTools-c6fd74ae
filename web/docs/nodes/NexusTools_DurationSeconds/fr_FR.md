# Duration Seconds - NexusTools {#duration-seconds-nexustools}

Réglez une durée en secondes, avec des boutons, un curseur ou un champ numérique, et envoyez-la à [Load Audio](#doc/nodes/NexusTools_LoadAudio#start-and-duration-inputs) ou à [Load Video](#doc/nodes/NexusTools_LoadVideo#start-and-duration-inputs) pour choisir la longueur qu'ils gardent.

Sa sortie `duration_seconds` est un simple nombre (FLOAT) : elle fonctionne donc aussi avec n'importe quelle autre entrée FLOAT. Le node fonctionne exactement comme [Start Seconds](#doc/nodes/NexusTools_StartSeconds), avec d'autres valeurs par défaut :

| | Start Seconds | Duration Seconds |
| --- | --- | --- |
| Valeur par défaut | 0 s | 5 s |
| Boutons de preset (valeurs d'usine) | 0, 1, 2, 5, 10, 20 | 1, 2, 3, 5, 10, 20 |
| Min / Max / Step du curseur (valeurs d'usine) | 0 / 20 / 0,1 | 0,1 / 20 / 0,1 |

![Duration Seconds en mode Buttons](asset/help/nodes/nexustools_duration_seconds_01_mode_buttons.webp)

![Duration Seconds en mode Slider](asset/help/nodes/nexustools_duration_seconds_02_mode_slider.webp)

![Duration Seconds en mode Input](asset/help/nodes/nexustools_duration_seconds_03_mode_input.webp)

Tout le reste fonctionne comme décrit sur la page Start Seconds :

- les trois [modes d'affichage](#doc/nodes/NexusTools_StartSeconds#setting-the-value) (Buttons, Slider, Input), le champ numérique et
  les touches **Flèche haut** / **Flèche bas** ;
- le [socket value_in](#doc/nodes/NexusTools_StartSeconds#the-value-in-socket), actif seulement en mode Input ; un lien venant d'un
  Start Seconds (un début et une durée croisés) ou qui crée une boucle est refusé ;
- la [limite Load Audio / Load Video](#doc/nodes/NexusTools_StartSeconds#when-it-feeds-a-load-audio-or-a-load-video) : relié à un
  loader dont la durée du fichier est connue, le node ne peut pas dépasser cette durée, et une valeur enregistrée plus longue est envoyée
  comme la durée du fichier, mais conservée ; choisir un autre fichier sur ce loader cale le node sur toute la durée du nouveau fichier,
  sauf s'il alimente aussi un autre loader ;
- le [panneau ⚙](#doc/nodes/NexusTools_StartSeconds#settings), **Save as default** compris. Chaque type de node a ses propres valeurs
  par défaut : enregistrer celles de Duration Seconds ne modifie jamais celles de Start Seconds.

Duration Seconds ne se relie qu'à une entrée `duration_seconds` de Load Audio ou de Load Video : un lien vers leur `start_seconds` est
refusé.

![Le panneau de réglages de Duration Seconds, identique à celui de Start Seconds avec les valeurs par défaut d'une durée](asset/help/nodes/nexustools_duration_seconds_04_settings.webp)
