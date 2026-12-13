# Speaker Diarization - NexusTools

Split a recording into one track per speaker, up to **four**, plus `vocals` (the voices only) and `non_vocals` (everything else).

Use it to isolate one person's voice, for example before a [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) or a [Mixer](#doc/nodes/NexusTools_Mixer). Diarization means finding who speaks when. The node needs a [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel) to separate the voices from the rest of the sound, and a [Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader) to tell the speakers apart. Its waveform editor lets you check the result, hear it and correct it by hand.

![Speaker Diarization in Pause: Regenerate, Continue, Manual Selection and the speaker, vocals and non-vocals waveforms](asset/help/nodes/nexustools_speaker_diarization_01_main.webp)

## Connections

| Input | What it is |
| --- | --- |
| `separation_model` | A model from [Load Separation Model](#doc/nodes/NexusTools_LoadSeparationModel). Required. |
| `diarization_models` | The bundle from the Diarization Models Loader. Optional: not needed when **Manual Selection** is ON. |
| `audio` | The mixed audio to process. |
| `num_speakers` | `0`: the model finds the number of speakers. `1`-`4`: you give the number. |

| Output | What it is |
| --- | --- |
| `speaker_1` ... `speaker_4` | One track per speaker, the same length as the input: the vocals inside that speaker's regions, silence everywhere else. An unused speaker gives a full-length silent track. |
| `vocals` | The separated vocals. |
| `non_vocals` | Everything else. |
| `segments_info` | The regions and how they were produced (see [segments_info](#segments-info) below). |
| `num_speakers` | The number of speakers found (in Manual Selection: the number of speakers that have at least one region, `0` if none). |

The speaker tracks are always cut from `vocals`, never from the original mix.

## Which model runs

The model that is switched on in the loader runs; the loader allows only one. If that model is not ready (missing,
incomplete or without its Python package), the node stops with an error: it never quietly uses another model. With no
model on, several models on or no loader connected, the error says so.

Model D needs an explicit `num_speakers` (1-4) and never puts overlapping speech in two tracks: see
[ERes2Net Fixed Centroids](#doc/models/eres2net_fixed_centroid).

Only the model that runs is loaded. The status words are explained on the
[Diarization Models Loader](#doc/nodes/NexusTools_DiarizationModelsLoader#status) page.

## Minimum Region Duration

Use it to drop very short regions, such as a cough or a single word given to the wrong speaker. It is a setting in this
Speaker's ⚙ panel (**Diarization** section): 0 to 5000 ms, default 0. After diarization, every speaker region shorter
than this is removed; a region of exactly this length is kept, and 0 keeps every region. No boundary moves, neighbouring
regions are not merged, and overlaps stay. A speaker left without any region is
removed and the following speakers move up one track (`speaker_3` becomes `speaker_2`, for example); `num_speakers`
then counts only the remaining ones, and `segments_info` notes it. The same rule applies to every model: A, B, C and D.

Changing it does not change the waveform shown: **Save**, then Run or Regenerate to get the new result. A workflow
saved before this setting existed keeps the value its former `min_duration_on_ms` input had.

## Manual Selection

**Manual Selection** ON skips diarization: you draw each speaker's regions yourself. The vocals are still separated, but no
diarization model is loaded or run, so no loader is needed. The speaker tracks are cut from the vocals only inside
the regions you draw. `diarization_models`, `num_speakers` and Minimum Region Duration have no effect. Exception: once another diarization model is selected, the next Run diarizes with it (see below).

Turning Manual Selection ON keeps the regions that are currently displayed as your starting point, so you
can correct an automatic result instead of starting over. **Clear Regions** empties all four lanes.

**Diarization model changes.** Manual regions remember the diarization model of the automatic result they started from. While that model is still selected in the Diarization Models Loader, a Run (Pause or Pass) keeps your regions. Once another model is selected, the next Run performs automatic diarization with it, in Pause and in Pass: your regions are replaced only if it succeeds, and Manual Selection then turns off; if it fails or is interrupted, Manual Selection and your regions stay as they were. Selecting a model alone never changes your regions, and selecting the original model again cancels the change. Regions drawn without an automatic result, or saved by an older NexusTools, record no model: Run keeps them. **Continue** never runs a model: it sends the regions shown. **Regenerate** always performs automatic diarization with the selected model.

## Waveform editor and playback

After a run each speaker gets a lane showing the vocals with that speaker's regions on top.

- **Automatic results are read-only.** Click a region to select it and to move the playhead; hover a
  region to hear it loop.
- **Manual Selection makes the lanes editable:** drag on empty lane space to create a region, drag its
  edges to resize it, drag its body to move it, press Delete to remove the selected region, or type exact
  Start / End values. Regions in the same lane cannot overlap. After a click in the editor, **Ctrl+Z** undoes
  (also **Clear Regions**), **Ctrl+Shift+Z** or **Ctrl+Y** redoes, and **Ctrl+C**, **Ctrl+X** and **Ctrl+V** copy,
  cut and paste the selected region.
- **Play** on a lane plays that speaker's track from the playhead and loops until you pause it. It always
  reflects your latest edits: no new Run is needed.

## Pause, Pass, Regenerate and Continue

These controls sit in the block on the node. They decide when the workflow goes on past the Speaker; they
never change what the node computes.

| Control | What it does |
| --- | --- |
| **Pause** | On a normal Run, the workflow stops at this node so you can inspect and edit. What is downstream of it does not run. The result is kept for **Continue**. |
| **Pass** | The node behaves like any other node: the workflow flows straight through. No Continue result is kept, and none is needed. |
| **Continue** | Pause only: resumes the workflow **downstream** of this node from the paused result, without running the Speaker or anything before it again (see [Continue](#continue)). The switch stays on Pause. It is not affected by the Regenerate Scope setting. In Pass it is only offered after a Manual Selection edit (see [Continue](#continue)). |
| **Regenerate** | Runs this node again with its current settings, in Pause and in Pass. Available only when something changed since the last successful run of this node - including the loader's switches and, depending on [Regenerate Scope](#regenerate-scope), what is upstream. When it cannot be honored it tells you why (see below). With Manual Selection ON, Regenerate turns Manual Selection off and runs the automatic diarization. While a Manual Selection result is shown, it also stays available without any change, to return to automatic diarization with the selected model. If it fails or is interrupted, Manual Selection and your regions come back. |

Regenerate and Continue are not available for a Speaker inside a subgraph; Pause and Pass still work there.

## Regenerate Scope

**Regenerate Scope** decides what **Regenerate** reruns. It is a setting of this Speaker, in its ⚙ panel
(**Regenerate** section), saved with the workflow (see [Settings](#settings)). Changing it never runs anything.

| Value | What Regenerate does |
| --- | --- |
| **Automatic (Group / Workflow)** (default) | Speaker outside any group: the full workflow, the normal way. Speaker inside a usable group: [scoped Regenerate](#scoped-regenerate). Speaker inside a group that cannot be used: Regenerate stops with a message. |
| **Full Workflow** | Always the normal full-workflow path, whether the Speaker is in a group or not. |
| **Current Group** | Requires a usable group around the Speaker and a scoped checkpoint. It never runs the full workflow. |

A *usable group* is a group that contains the Speaker Diarization node and whose boundary can be worked out (a
path that leaves the group and comes back in, for example, makes it unusable).

**NexusTools never silently falls back to the full workflow.** If Automatic is currently using a group, or Current
Group is selected, and scoped Regenerate cannot be honored, NexusTools **stops**: a message says why and nothing
is queued. The full workflow only runs when you choose **Full Workflow** (or press Queue Prompt yourself).
Typical reasons:

| Message | Reason |
| --- | --- |
| Speaker is not inside a usable group. | Current Group is selected and the Speaker is in no group. |
| This Speaker group cannot be used for scoped Regenerate. Run the workflow again. | Unusable group: the boundary cannot be worked out. |
| Speaker checkpoint is no longer available. Run the workflow again. | Missing checkpoint: nothing was captured yet, or the capture is gone. |
| The Speaker group boundary changed. Run the workflow again before Regenerate. | Changed group boundary: the connections entering the group differ from the last run. |
| Scoped Regenerate currently supports AUDIO group boundaries only. | Unsupported DATA boundary: something other than audio enters the group. |
| A node in this run needs outside data that has no checkpoint. Run the workflow again. | Outside DATA dependency: a downstream node needs data from outside the group that was not captured. |

Other messages follow the same pattern: run the workflow again with Queue Prompt, then Regenerate.

## Scoped Regenerate

When Regenerate is scoped (a Speaker inside a usable group, with Automatic or Current Group), it does not rerun the
whole workflow:

- The **audio that enters the group is captured** on every normal Run (Queue Prompt). Regenerate reuses that
  captured audio, so the expensive work upstream of the group - loading, generating or processing the audio -
  does **not** run again.
- The nodes **inside the group**, including the Speaker, are calculated again with their current values.
- Settings that reach the group **from outside** (a model, a number, a switch) stay current: if you changed one, the
  rerun uses the new value.
- **Pause:** the run stops at the Speaker; what is downstream does not run. **Pass:** the workflow continues
  downstream of the Speaker after the rerun.
- Changing only the **frozen upstream data** (for example a new source file or a new seed before the group) does not
  make scoped Regenerate available, because it would reuse the captured audio anyway. Queue Prompt brings such a
  change in.
- A normal **Queue Prompt refreshes the capture** after a successful run. Regenerate keeps it as it is, so you can
  repeat Regenerate as often as you like. Reloading the page starts without a capture: run the workflow once first.
- When something changed but a scoped rerun is not possible, Regenerate stays available and clicking it explains why.

## Continue

After a successful Speaker result in **Pause**, **Continue** reuses that exact result and runs only what is
**downstream** of the Speaker. The Speaker, the nodes before it and any expensive audio generation upstream do
**not** run again. Continue reuses the paused Speaker result even if ComfyUI's normal execution cache is no longer
available.

- **Pause only.** A successful Run or Regenerate in Pause keeps the result for Continue. In **Pass** no Continue
  result is kept: the workflow already continues downstream on its own. One exception: in Pass, after a Manual
  Selection edit, Continue applies the edited regions to the vocals of the last result and goes on downstream,
  without running the Speaker again.
- **Downstream stays current.** The paused Speaker result is fixed, but the nodes after it use their **current**
  values. For example: Pause, change a gain or an effect after the Speaker, Continue: the same Speaker result goes
  through the new setting.
- **Repeat as often as you like.** Every Continue uses the same paused result, so you can adjust the downstream
  nodes and Continue again without running the Speaker. Continue never creates a new Speaker result.
- **Regenerate vs Continue.** **Regenerate** computes the Speaker again (from its group input when it is scoped).
  **Continue** keeps the current paused result and goes on downstream. A successful Regenerate in Pause replaces
  the result that later Continues use.

### When Continue cannot be used

Continue only reuses a result that still matches the Speaker. After a change that would alter the Speaker's
result - a Speaker setting, a relevant change upstream or inside its
group, or a switch on the loader - the older result is out of date. Regenerate (or Run) in
Pause first; that result is then the one Continue uses. A Manual Selection edit or **Clear Regions** made on the
same audio is the exception: Continue applies those regions to the paused vocals directly. This also holds when another diarization model has been selected since: Continue sends the edited regions and does not run that model. An automatic result with another model selected is out of date: Run or Regenerate first.

**NexusTools never silently falls back.** When the Continue result is missing, damaged, out of date, or was not
kept because of the limit below, NexusTools **stops**: a message says why and nothing is queued. It does not rerun
the Speaker, does not rerun upstream and does not run the full workflow.

| Message | Meaning |
| --- | --- |
| No Speaker Continue checkpoint is available. | Nothing was kept yet: run the workflow in Pause first. |
| Speaker Continue checkpoint is no longer available. Run or Regenerate Speaker again. | The kept result is missing or damaged. |
| Speaker changed. Regenerate before Continue. | The Speaker changed since its paused result. |
| Continue checkpoint was not created: audio exceeds the 3-minute limit. Raise the limit in NexusTools Settings, then run or Regenerate again. | The audio was longer than the [Continue checkpoint limit](#continue-checkpoint-limit) (here 3 minutes). The limit is in this Speaker's ⚙ panel. |
| A node after Speaker needs outside data that has no checkpoint. Run the workflow again. | A downstream node needs data that comes from outside the kept result. |
| Nothing after Speaker to continue. | No output node is downstream of the Speaker. |
| Speaker preview audio is no longer available. Run the workflow again. | Continue after a Manual Selection edit in Pass: the last result's preview audio is gone. |
| This Speaker result cannot be continued from its preview audio (it goes beyond full scale). Run the workflow again. | Continue after a Manual Selection edit in Pass: the preview audio cannot be used. |

Other messages follow the same pattern: run the workflow again with Queue Prompt, then Continue.

### Continue checkpoint limit

The Continue checkpoint limit sets the longest paused result that is kept for Continue: **1 minute**,
**3 minutes** (default), **5 minutes**, **10 minutes** or **20 minutes**. It is a setting of this Speaker, in its ⚙
panel (**Continue > Maximum audio duration**), saved with the workflow (see [Settings](#settings)).

- It applies **only** to what is kept for Continue. It does not limit what the Speaker can process and does not
  change Regenerate.
- Longer audio is still processed normally; only the Continue result is not kept, and Continue says so.
- A change applies to **future** runs only. Example: 4-minute audio with the limit at 3 minutes keeps no Continue
  result. Raising the limit to 5 minutes does not add one to the existing result: Run or Regenerate the Speaker
  in Pause again, then Continue.

### After a reload or a restart

The Continue result belongs to the current page session. After reloading the page, opening the workflow again or
restarting ComfyUI, do not count on it: Run or Regenerate the Speaker in Pause again before Continue.

## Settings

Select the Speaker and click ⚙ in ComfyUI's selection toolbox: it opens **Speaker Settings**. They belong to **this node**: they are saved in the workflow with
it, and a copied or duplicated Speaker takes them along. Two Speakers can have different settings.

| Section | Settings |
| --- | --- |
| **Diarization** | [Minimum Region Duration](#minimum-region-duration), in ms. |
| **Regenerate** | [Regenerate Scope](#regenerate-scope). |
| **Continue** | **Maximum audio duration**: the [Continue checkpoint limit](#continue-checkpoint-limit). |
| **Pause \| Pass** | **New node behavior**: whether a new Speaker starts in Pause or Pass. It only matters with Save as default; this Speaker keeps the Pause \| Pass set on the node. |
| **Notifications** | How this Speaker gets your attention when it stops at its Pause: **Global** (the NexusTools settings) or **Custom**, this node's own choice of **Beep** (with its sound) or **Beep Visual** (with its effect and color, or its Alert Message for Center Alert), one at a time, or neither. |
| **Waveform** | The color of each speaker lane and of the vocals / non-vocals waveforms, the height of the speaker, vocals and non-vocals lanes, and the **Waveform Gap** between lanes (0 to 16 px). A node too short for taller lanes grows to fit. |
| **Buttons** | The colors of **Regenerate**, **Continue**, **Manual Selection** (while it is on) and **Clear Regions**. Pause and Pass use the NexusTools Pause and Pass colors (*Settings > NexusTools > Appearance*). |

The changes show on the node while the panel is open; nothing is kept until you save.

- **Save**: applies the settings to this Speaker. A new Minimum Region Duration is used by the next Run or Regenerate.
- **Save as default**: saves on this Speaker, then makes these settings what every **new** Speaker starts with. Existing Speakers and
  workflows keep their own. Notifications are not part of the defaults: a new Speaker uses Global.
- **Reset** shows your saved defaults. **Factory reset** shows the built-in settings (and Pause). Both put Notifications back to
  Global. Neither saves anything by itself.
- Closing the panel any other way (×, Escape, a click outside) cancels.

The saved defaults can be exported, imported or reset in *Settings > NexusTools > Node Defaults*. A Speaker from a workflow saved
before Speakers had their own settings opens with the settings this installation used for Speakers at that time. Settings saved by a
newer NexusTools are shown but cannot be changed: the panel says so.

![The Speaker Settings panel: Diarization, Regenerate, Continue, Pause | Pass, Notifications, Waveform and Buttons](asset/help/nodes/nexustools_speaker_diarization_02_settings.webp)

## segments_info

A description of the result, for the nodes or scripts that read it. `schema_version` 1: `num_speakers_detected`, `segments`
(each with `start_sec`, `end_sec` and `speaker_index`, which starts at 0: 0 is `speaker_1`), `notes` and `source`, which is `automatic`, `edited`
(saved edited regions replaced the automatic result) or `manual`.
