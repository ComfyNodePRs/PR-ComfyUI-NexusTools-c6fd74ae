# Clear Results - NexusTools

Clear every result the NexusTools nodes of the workflow on screen show, so that the next Run computes them again: a fresh diarization,
a fresh voice conversion, a fresh mix. Use it when a result you see comes from an earlier Run and you want to start over without
changing any setting.

The node has no input and no output and never runs with the workflow. Put it anywhere in the workflow and click **CLEAR ALL RESULTS**.
Nothing is queued: run the workflow yourself when you are ready.

## What is cleared

For every NexusTools node of the workflow, subgraphs included:

- **Speaker Diarization**: its regions on screen, its Continue and Regenerate checkpoints. Regenerate and Continue wait for the next Run.
- **Voice Changer**: its conversion, a Generate not delivered yet, its waiting result.
- **Mixer**: its mix and what its strips show of a run.
- **Preview Audio**, **Save Audio**, **Save Video**: the player's last result. Save Video also forgets which file it saved.
- **Video Compare**: the A / B pair and its paused session in memory.
- Every waiting Pause, Continue and **Last Run** state, and the results kept in this browser for a page reload.

## What is kept

Links, widget values, sources and their previews, regions, Speaker Manual edits, EQ, FX, envelopes, presets, levels, pan, speed, pitch,
mute, solo, Pause | Pass, Auto | Manual, node colors and settings, loaded models, the Regions Assembler cache and every file saved in
the output folder. Other workflows keep their results.

## When it refuses

- **A workflow is running or queued**: wait until the queue is empty, then clear.
- **The same workflow is open in another tab**: both tabs share its results. Close one of them, then clear.

The line under the button says what happened. If the server cannot clear the results, nothing changes on screen: try again. A
checkpoint file that cannot be deleted at once is deleted at that Speaker's next run.
