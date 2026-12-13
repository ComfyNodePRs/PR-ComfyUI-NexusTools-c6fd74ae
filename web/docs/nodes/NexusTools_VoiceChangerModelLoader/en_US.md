# Voice Changer Model Loader - NexusTools

Load the voice conversion model (Fun-CosyVoice3-0.5B-2512) used by [Voice Changer](#doc/nodes/NexusTools_VoiceChanger).

Connect its `voice_changer_model` output to the Voice Changer's `voice_changer_model` input. Install the model once, by hand, in a `cosyvoice` model folder (steps below): NexusTools never downloads it.

| Input / output | What it is |
| --- | --- |
| `model_name` | The model folder, chosen from the folders inside your `cosyvoice` model folders. It shows `(no model found)` when there is none, and a warning under it when the selected model cannot be loaded (see [Errors](#errors)). |
| `voice_changer_model` | The loaded model, for the Voice Changer only. |

![Voice Changer Model Loader with the Fun-CosyVoice3-0.5B-2512 model](asset/help/nodes/voice_changer_model_loader_01_main.webp)

## Supported model

One model is supported: **Fun-CosyVoice3-0.5B-2512** by FunAudioLLM, Hugging Face revision
`29e01c4e8d000f4bcd70751be16fa94bf3d85a18`. The node uses five of its files and checks the exact size and checksum (SHA-256) of each
before any conversion; nothing else in that repository is needed.

| File | Size (bytes) | Direct download |
| --- | --- | --- |
| `cosyvoice3.yaml` | 6,934 | [cosyvoice3.yaml](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/cosyvoice3.yaml) |
| `flow.pt` | 1,329,116,148 | [flow.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/flow.pt) |
| `hift.pt` | 83,202,622 | [hift.pt](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/hift.pt) |
| `speech_tokenizer_v3.onnx` | 969,451,503 | [speech_tokenizer_v3.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/speech_tokenizer_v3.onnx) |
| `campplus.onnx` | 28,303,423 | [campplus.onnx](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/resolve/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/campplus.onnx) |

Model page: <https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512> (no sign-in needed).

The model is identified by this repository, `FunAudioLLM/Fun-CosyVoice3-0.5B-2512`, never by the name of its folder on your disk:
`Fun-CosyVoice3-0.5B`, `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` and `Fun-CosyVoice3-0.5B-2512` are the same model when they hold these
five files. A complete copy of the repository (about 9.7 GB, with the text-to-speech parts) works too; the node reads only these five.

## Install it step by step

NexusTools never downloads a model: you download the five files once, by hand.

**Step 1 -- create the destination folder** `ComfyUI/models/cosyvoice/Fun-CosyVoice3-0.5B-2512/`: in your ComfyUI folder, open
`models`, create `cosyvoice` if it does not exist, then create `Fun-CosyVoice3-0.5B-2512` in it. This is the folder of a portable
ComfyUI; if your `extra_model_paths.yaml` registers a `cosyvoice` folder, you can create `Fun-CosyVoice3-0.5B-2512` there instead
(see below). Once the model is installed, it looks exactly like this:

```
ComfyUI/
└── models/
    └── cosyvoice/
        └── Fun-CosyVoice3-0.5B-2512/
            ├── cosyvoice3.yaml
            ├── flow.pt
            ├── hift.pt
            ├── speech_tokenizer_v3.onnx
            └── campplus.onnx
```


**Step 2 -- download** the five files with the direct links of the table above (about 2.4 GB in all). The other files of the model
page (`llm.pt`, `llm.rl.pt`, `flow.decoder.estimator.fp32.onnx`, ...) are not used: skip them.

**Step 3 -- move the five files into the folder** of step 1, directly in it, without renaming them (a browser may add ` (1)` to a
file downloaded twice: remove it).

**Step 4 -- select the model**: press **R** (or reload the page), then choose `Fun-CosyVoice3-0.5B-2512` in the Loader's `model_name`.

**Step 5 -- check it**: the first run checks the five files (size and checksum: a few seconds), then loads the model. A missing file, or
one with another name, stops the node with **is incomplete ... (missing: [...])**, which names it: download it again (step 2) or give it
back its exact name (step 3). A file of another version, or an interrupted download, stops it with **has an unexpected size**: download
that file again.

What to keep exactly:

- **The five file names**: never rename them. The node finds them by these names.
- **The folder name** `Fun-CosyVoice3-0.5B-2512` is the recommended one; another name also works: it is what `model_name` shows and
  what a workflow saves. A folder you already have, such as `FunAudioLLM--Fun-CosyVoice3-0.5B-2512` with the files in
  `snapshots/<revision>/` or `snapshots/master/`, works as it is: the five files may sit in one subfolder of the model folder. They
  must be real files: a Hugging Face cache whose snapshot only holds links to `blobs/` (Linux, macOS) is not read -- copy the five
  files into a folder of their own.
- **A workflow from another machine** names that machine's folder: if yours has another name, the Loader shows *Model '...' is not
  available*. Choose your folder in `model_name` and save the workflow; NexusTools never replaces the name by itself.
- **One model per folder**: a model folder holding two complete copies of the five files is refused (ambiguous).

A `cosyvoice` folder declared in `extra_model_paths.yaml` works the same way (restart ComfyUI after editing that file). Every registered
`cosyvoice` folder is searched, `ComfyUI/models/cosyvoice/` included, and `model_name` lists the model folders of all of them: no
shared folder is required. See also
[Model Downloads & Installation](#doc/models/downloads).

## Python packages

Two small parts of the model (the speech tokenizer and the speaker embedding) run on the CPU with the Python package `onnxruntime`. It
is deliberately not in NexusTools' `requirements.txt`, because it comes in several builds that cannot be installed together: install
the build that fits your machine, in the Python that runs ComfyUI. Without it, NexusTools still loads; only this node fails when it
runs, naming the missing package.

## Errors

The Loader shows these problems itself, in orange under `model_name`, when the workflow is opened or the model changes (an opened
workflow also shows it once as a notification). A Run that needs the Loader stops on them before anything runs, with the same text;
a Loader that a Pause leaves out of the Run is checked only when it runs.

- **No CosyVoice3 model found in the 'cosyvoice' model folders**: none of the folders ComfyUI registers for `cosyvoice` (the message
  lists them) holds a model folder. Do steps 1 to 4 above in one of them.
- **Model '...' is not available**: the workflow names a model folder that is not installed here (saved on another machine, renamed
  or removed). Choose an installed model in `model_name` (the message lists them), or install the missing one, then save the workflow.
- **is incomplete ... (missing: [...])**: the model folder does not hold all five files; the message lists the missing ones. Download
  them (step 2) and put them next to the others (step 3).
- **has an unexpected size** / **does not match the supported Fun-CosyVoice3-0.5B-2512 file**: a file is from another version, was
  renamed from another file, or its download was interrupted. Download that file again with its link above.
- **is ambiguous**: two subfolders of the model folder each hold the five files (keep one), or a model folder of that name exists in
  several `cosyvoice` model folders (keep one, or rename one).
- **needs the Python package 'onnxruntime'**: see [Python packages](#python-packages).

The model follows ComfyUI's usual memory management: it goes to ComfyUI's compute device when the Voice Changer converts and is
offloaded like any other model.
