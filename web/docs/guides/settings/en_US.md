# NexusTools Settings

The global NexusTools settings are in ComfyUI's **Settings** (the gear at the bottom left), section **🛠️ NexusTools**. They
belong to your ComfyUI user profile: they are never saved in a workflow, and they apply to every workflow. The settings of one
node are in that node's ⚙ panel instead and are saved with the workflow: see [NexusTools overview](#doc/guides/overview#settings).

![The NexusTools section of ComfyUI's Settings: General, Appearance, Notifications, Load Audio, Audio, Drag & Drop, Canvas, Video Frame Extractor, Node Defaults and Factory Reset](asset/help/nexustools_settings_main.webp)

Every change is saved at once. Unless a setting below says otherwise, it also takes effect at once, without reloading the page
or restarting ComfyUI.

## General

| Setting | Values | Default | What it does |
| --- | --- | --- | --- |
| **Default Help Language** | English (en_US), Français (fr_FR), Español (es_ES), Deutsch (de_DE), Italiano (it_IT), 中文 (zh_CN), 日本語 (ja_JP), 한국어 (ko_KR) | English (en_US) | The language Help opens in. A page not translated yet is shown in English. It is used the next time the Help window opens. The language menu at the bottom of the Help window changes the language at once and updates this setting too. |

## Appearance

| Setting | Default | What it does |
| --- | --- | --- |
| **NexusTools Default Color** | `0098fd` | The accent color of the common NexusTools interface: the Save buttons and sliders of the node settings panels, the ⚙ and ? of the selection toolbox, the selected options of some nodes. A node's own colors and its action buttons keep theirs. |
| **NexusTools Node Header Color** | `0098fd` | The title bar color of the NexusTools nodes. A color given to a node itself is kept. |
| **NexusTools Node Body Color** | `1c324d` | The body color of the NexusTools nodes. A color given to a node itself is kept. |
| **Pause Color** | `e56c7b` | The color of **Pause** in every NexusTools Pause \| Pass control. |
| **Pass Color** | `6a8a00` | The color of **Pass** in every NexusTools Pause \| Pass control. |
| **Reset Colors to Factory Defaults…** | button **Reset…** | After a confirmation, sets the five colors above back to their defaults -- and nothing else. A color given to a node itself is kept. |

Each color here, like every color swatch in the nodes' ⚙ panels, opens the NexusTools color picker:

- Drag in the square to set the shade and on the vertical bar to set the hue. The arrow keys work too (Shift for bigger steps).
- Type or paste a `#RRGGBB` value in the HEX field: only a complete value is applied. The copy button beside it copies the value.
- **Factory colors**: 48 ready-made colors, one click each.
- **My colors**: **+** saves the current color. Click a saved color to apply it; point at it and click its **×** to delete it. My colors are shared by every node and workflow, and kept in your ComfyUI user profile.
- The reset button (↺) goes back to that color's own default; on a node set to **Custom**, back to **Global**.
- **Escape** goes back to the color the picker opened with. **×**, **Enter** or a click outside closes the picker and keeps the color.

## Notifications

**Pause notifications** decides how a NexusTools node that stops at its **Pause** gets your attention: a sound (**Beep**) or
something to see (**Beep Visual**). Only one can be on at a time: turning one on turns the other off. Both are off by default.

| Option | Values | Default |
| --- | --- | --- |
| **Beep** | on / off | off |
| **Beep Sound** (with Beep) | Soft, Chime, Double, Custom sound | Soft |
| **Beep Visual** | on / off | off |
| **Visual Effect** (with Beep Visual) | Blink Until Click, Blink 10 Seconds, Fixed Until Click, Center Alert | Blink Until Click |
| **Visual Color** (outline effects) | Teal, Cyan, Blue, Amber, Purple | Teal |
| **Alert Message** (Center Alert) | a text; `{node}` is replaced by the node's name | `{node} is waiting for your input.` |

- **▶** plays the chosen sound. **Custom sound** asks for a WAV, MP3, FLAC or OGG file, which is kept in ComfyUI's user data
  (`NexusTools/sounds/`); it plays for 5 seconds at most.
- A node's ⚙ panel can follow these settings (**Global**) or have its own (**Custom**).
- A change applies to the next Pause.

## Load Audio

| Setting | Values | Default | What it does |
| --- | --- | --- | --- |
| **Waveform Color** | a color | `6fb3ff` | The waveform color of every Load Audio, Preview Audio and Save Audio node set to **Global**. The ⚙ panel of each of these nodes can give it its own color instead (**Custom**). |
| **Reset Waveform Color to Factory Default…** | button **Reset…** | | After a confirmation, sets **Waveform Color** back to `6fb3ff` -- and nothing else. A node given its own color keeps it. |
| **Default Output Mode** | Standard, Advanced | Standard | The outputs a **new** [Load Audio](#doc/nodes/NexusTools_LoadAudio) shows: Standard, `audio` and `filename`; Advanced, every output. Existing nodes keep their own mode. |

## Audio

| Setting | Values | Default | What it does |
| --- | --- | --- | --- |
| **Mixer Sample Rate** | 44.1 kHz, 48 kHz, 96 kHz | 48 kHz | The rate every [Mixer](#doc/nodes/NexusTools_Mixer) works at, when it plays and when it runs. Audio at another rate is converted as it enters the Mixer, and the Mixer's outputs are at this rate. 96 kHz uses more CPU and memory. A change restarts the Mixer's live playback; a run uses the value set when it is queued. |

## Video Frame Extractor

For the [Video Frame Extractor](#doc/nodes/NexusTools_VideoFrameExtractor) nodes.

| Setting | Values | Default | What it does |
| --- | --- | --- | --- |
| **Default Output Directory** | a folder | `Output` | Where a node with an empty Destination exports: `Output` (ComfyUI's output folder itself), a folder inside it, such as `Output/Frames` or just `Frames`, or a full path. ComfyUI accepts a full path only from the computer it runs on. Each export makes its own numbered folder there. A Destination set on a node is never changed. |

Its preview colors are each node's own, in its ⚙ panel (see [Preview colors](#doc/nodes/NexusTools_VideoFrameExtractor#preview-colors)).

## Regions Assembler

For the [Regions Assembler](#doc/nodes/NexusTools_RegionsAssembler) nodes, which keep every generated H3 clip on disk so that later
Runs can reuse it.

| Setting | Values | Default | What it does |
| --- | --- | --- | --- |
| **Regions Assembler — Default Cache Retention** | 24 hours, 48 hours, 1 week, 1 month, Custom… | 48 hours | How long a **new** Regions Assembler keeps a generated clip after the last Run that used it. Existing nodes keep their own **Keep Cache**, set in their ⚙ panel. A clip past its time is removed when ComfyUI starts. |
| **Custom Cache Retention (hours)** | 1 to 8760 (a year) | 48 | The number of hours used when Default Cache Retention is **Custom…**. |

A Regions Assembler's **Save as default** also writes these two settings.

## Drag & Drop

What is created when a file is dropped on an empty spot of the canvas. One setting per kind of file: **Image**, **Video** and
**Audio**. Each is **Original behavior** by default: ComfyUI's own drop (a file holding a workflow opens that workflow).

| Setting | Values |
| --- | --- |
| **Image** | Original behavior, ComfyUI — Load Image, Pixaroma — Load Image, Pixaroma — Load Image Mini, Mpi — Load Image, iTools — Load Image, KJNodes — Load & Resize Image, RMBG — Load Image, RMBG — Load Image Basic, RMBG — Load Image Advanced |
| **Video** | Original behavior, ComfyUI — Load Video, NexusTools — Load Video, VHS — Load Video, VHS — Load Video FFmpeg, Mpi — Load Video Upload, Pixaroma — Load Video, Pixaroma — Load Video Frame |
| **Audio** | Original behavior, ComfyUI — Load Audio, NexusTools — Load Audio, VHS — Load Audio Upload, Mpi — Load Audio Upload, Pixaroma — Load Audio |

- With a loader chosen, each dropped file gets its own node (several images: one node each), even a file that holds a workflow.
  Hold **Ctrl** while dropping **one** file to open its workflow instead.
- A loader that is not installed is replaced by ComfyUI's own loader for that kind of file. So is a VHS loader given a file it
  does not read (VHS reads MP4, WebM and MKV videos, and MP3, WAV and Ogg audio).
- The setting is read at each drop.

## Canvas

| Setting | Values | Default | What it does |
| --- | --- | --- | --- |
| **Pin / Unpin** | Enabled, Disabled | Enabled | Shows the NexusTools [Pin](#doc/guides/pin) / [Unpin](#doc/guides/unpin) button in ComfyUI's selection toolbox. Disabled hides the button. Items already pinned stay pinned, and ComfyUI's own Pin / Unpin (right-click menu) is not changed. |

## Node Defaults

The settings new NexusTools nodes start with: what **Save as default** in a node's ⚙ panel writes.

| Setting | Button | What it does |
| --- | --- | --- |
| **Export node defaults** | **Export…** | Saves them to a JSON file, `nexustools_node_defaults.json`, that another installation can import. |
| **Import node defaults** | **Import…** | Reads such a file. The whole file is checked first: an invalid one changes nothing. Only new nodes use the imported defaults. |
| **Reset Node Defaults (Save as default) to Factory…** | **Reset…** | After a confirmation, forgets every saved node default: new nodes start from the built-in settings. |

These three never change existing nodes or workflows.

The file also holds the global settings that a **Save as default** can write: **Waveform Color**, **Default Output Mode**,
**Default Output Directory** and the Regions Assembler's two cache retention settings. Export saves them, Import sets those the file holds
and no other setting, and Reset Node Defaults leaves them as they are. An older file without them imports as before.

## Factory Reset

**Reset ALL NexusTools Settings to Factory Defaults…** (button **Factory Reset**) asks for a confirmation, then:

- sets **every** NexusTools setting on this page back to its default: General, Appearance, Notifications (including the custom
  sound's name), Load Audio, Audio, Video Frame Extractor, Regions Assembler, Drag & Drop and Canvas;
- forgets every saved node default, as **Reset Node Defaults** does.

It does not change your workflows, the settings of existing nodes, the sound files, the FX presets or the pages you starred
(★) in Help. A message confirms the reset, or says what could not be reset.
