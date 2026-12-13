# Glossary

The technical terms used in NexusTools and its Help, grouped by field. Names shown in the interface (nodes, inputs, buttons,
options) are written as ComfyUI shows them.

## ComfyUI and workflows

- **Node**: one box of a workflow. It receives values on its inputs, does one job and gives the result on its outputs.
- **Custom node**: a node that does not come with ComfyUI itself; NexusTools is a pack of custom nodes.
- **Workflow**: a graph of linked nodes, saved as a JSON file and run as a whole.
- **Canvas**: the area of ComfyUI where the workflow's nodes and links are shown and edited.
- **Socket (input / output)**: a connection point on a node. A link joins an output to an input of the same type, for example
  AUDIO to AUDIO.
- **Widget**: a control drawn on a node (a number, a list, a text field) that sets one of its values directly.
- **Selection toolbox**: the small bar ComfyUI shows above the selected node. NexusTools adds its **?** (Help) and **⚙**
  (the node's settings) there.
- **Group**: a frame around several nodes on the canvas. A group can be muted or bypassed as a whole; NexusTools'
  [Is Group Active](#doc/nodes/NexusTools_IsGroupActive) reads that state.
- **Mute / Bypass**: ComfyUI modes of a node. A muted node does not run; a bypassed node lets its inputs through unchanged.
- **Subgraph**: a group of nodes packed into a single node, which can be opened to edit its inside.
- **Run (queue)**: sending the workflow to ComfyUI to be executed; runs wait in the queue in order.
- **Pause / Pass**: the switch on some NexusTools nodes. **Pause** stops the workflow at that node so you can check or edit
  the result before the rest runs; **Pass** lets the workflow run straight through.
- **Continue**: after a Pause, runs what comes after the paused node, reusing its result instead of computing it again.
- **Regenerate**: a button that runs a NexusTools node again with its current settings, for example after you changed one.
- **Preset**: a saved set of settings that can be loaded again, such as a Mixer Track or Master preset (a JSON file).
- **Model folder**: a folder where ComfyUI looks for model files, such as `ComfyUI/models/diarization`; more folders can be
  declared in `extra_model_paths.yaml`.

## Audio and mixing

- **Audio signal**: the sound itself, a series of samples over time.
- **Waveform**: the drawing of an audio signal over time, used to see and edit it. It shows the signal; it is not the signal.
- **Sample**: one value of an audio signal at one instant. **Sample rate**: how many samples per second, such as 48 kHz.
- **Channel**: one stream of an audio signal: mono has one channel, stereo has two (left and right).
- **Track**: one audio source on a mixer, with its own settings. A track can be mono or stereo: a track is not a channel.
- **Strip (channel strip)**: the column of a mixer that controls one track or the master: its level, pan, EQ, effects and meter.
- **Master**: the strip where every track is added together into the final stereo mix.
- **Level / Gain**: how loud a signal is, in decibels. Raising the gain makes it louder, lowering it makes it quieter.
- **dB / dBFS**: decibels measure level ratios; dBFS measures a digital level against full scale, where 0 dBFS is the highest
  level a sample can reach.
- **Peak**: the highest level a signal reaches. **Clipping**: what happens when a signal goes past 0 dBFS and its tops are cut
  off, an audible distortion.
- **Meter / VU meter**: a level display. A peak meter follows every peak; a VU meter shows an averaged level, closer to the
  loudness you hear.
- **Pan**: where a sound sits between the left and right speakers.
- **EQ (equalizer)**: raises or lowers chosen frequency bands to change the tone of a sound.
- **Effect (FX) / FX chain**: a process applied to the sound, such as a compressor; an FX chain is several effects in a set
  order.
- **Threshold**: the level at which an effect such as a compressor or a gate starts to act.
- **Compression**: lowering the loud parts above a threshold, so that the level is more even.
- **Limiter**: a strong compressor that keeps the level under a ceiling.
- **Gate / Expander**: lowers the quiet parts below a threshold, such as background noise between words.
- **Reverb**: the many reflections that make a sound seem to be in a room, a hall or a cave.
- **Wet / Dry**: the processed sound (wet) and the original sound (dry); an effect's mix of the two sets how strong it sounds.
- **Bypass (effect)**: an effect switched off while it stays in its chain; the sound goes through unchanged.
- **Region**: a part of an audio file's timeline, drawn on its waveform, that a node keeps, plays or edits.
- **Timeline**: the time axis of a sound or a video, from its start to its end.
- **FULL / TRIM / MERGE**: how NexusTools lays out regions on the output's timeline: FULL keeps the whole timeline, silent
  outside the regions; TRIM keeps from the first region to the last; MERGE joins the regions end to end.
- **Playhead**: the marker of the current playback position on a timeline.
- **Loop**: playing a part over and over.
- **Monitoring**: listening to the sound while you work on it, before or without a run, such as the Mixer's live playback.

## Video and post-production

- **Frame**: one still picture of a video.
- **Frame rate (FPS)**: how many frames a video shows per second. It is not the audio's sample rate.
- **CFR / VFR**: constant frame rate (every frame lasts the same time) and variable frame rate (frame durations vary, as in many
  phone recordings).
- **Codec**: the method that compresses the video or the audio, such as H.264, H.265 or AAC.
- **Container**: the file format that holds the streams, such as MP4 or MKV. The same container can hold different codecs.
- **Encode / Re-encode**: compressing with a codec; re-encoding decodes and compresses again, while a copy keeps the
  original data unchanged.
- **Clip**: a piece of video or audio placed on a timeline, from one file.
- **In / Out points**: where a selection starts and ends in a source, such as the `start_seconds` and `duration_seconds` window
  of Load Audio and Load Video.
- **Crop**: cutting off the edges of a picture to change its shape, without stretching it.

## Speaker diarization and AI models

- **Speaker diarization**: finding who speaks when in a recording, and giving each part of the speech to a speaker.
- **Speaker**: one person speaking in a recording.
- **Segmentation**: cutting a recording into parts of speech, the first step of diarization.
- **Overlap**: moments when two speakers talk at the same time.
- **Embedding (speaker embedding)**: a list of numbers that describes a voice, like a fingerprint, used to tell voices apart.
- **Centroid**: one reference voice per speaker, built from that speaker's embeddings; model D (ERes2Net Fixed Centroids) gives
  each moment of speech to the closest one.
- **Source separation**: splitting a mix into its parts, such as the voices and everything else. It is not diarization:
  separation gives `vocals` and `non_vocals`, diarization tells the speakers apart.
- **Model / Checkpoint**: the file holding a trained AI model's weights, such as a `.safetensors`, `.nemo` or `.onnx` file. Not
  to be confused with a Continue checkpoint: the paused result NexusTools keeps for **Continue**.
- **ONNX / Runtime**: ONNX is a portable model format; a runtime, such as `onnxruntime`, is the Python package that runs it.

See also: [NexusTools overview](#doc/guides/overview), [Model Downloads & Installation](#doc/models/downloads).
