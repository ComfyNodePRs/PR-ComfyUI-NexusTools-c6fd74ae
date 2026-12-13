# Credits & Acknowledgements

NexusTools is made by Nexus Fred and released under the MIT License. This page thanks the people, tools and projects behind it,
and says what each one brought. It is a thank-you, not a licence notice: the licences of the third-party code are in
`THIRD_PARTY_NOTICES.md` and in the `LICENSES/` folder, both at the top of the NexusTools folder.

## Thanks {#thanks}

- **Pixaroma** ([ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)): for the inspiration given to the project,
  above all in the design of ComfyUI interfaces and documentation.
- **Claude Code — Anthropic**: for its part in the development, implementation, tests and validation of NexusTools.
- **ChatGPT / HAL — OpenAI**: for its help with design, architecture, technical research, specifications and documentation.
- **Codex Desktop — OpenAI**: for occasional contributions to research, experiments and prototypes: the audits of Load Video's
  timing and reliability, an audit of the Help content, and the prototype of Speaker Context from Video (a node since removed).

## Code adapted from open-source projects {#adapted-code}

Code from these projects is reused or adapted in NexusTools, under their licences.

| Project | Author | Licence | Used for |
| --- | --- | --- | --- |
| [ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma) | pixaroma | MIT | The Help window: its floating frame, drag and resize, layout and styles, Home screen, search and page actions |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Phil Wang (lucidrains) | MIT | The Mel-Band RoFormer architecture of Load Separation Model |
| [Music-Source-Separation-Training](https://github.com/ZFTurbo/Music-Source-Separation-Training) | Roman Solovyev (ZFTurbo) | MIT | The Mel-Band RoFormer architecture and its attention |
| [CosyVoice](https://github.com/FunAudioLLM/CosyVoice) | Alibaba (FunAudioLLM) | Apache-2.0 | The CosyVoice3 voice conversion of Voice Changer (flow, HiFT vocoder) |
| [Matcha-TTS](https://github.com/shivammehta25/Matcha-TTS) | Shivam Mehta | MIT | The flow-matching base and mel spectrogram of Voice Changer |
| [openai-whisper](https://github.com/openai/whisper) | OpenAI | MIT | The log-Mel front end of Voice Changer's speech tokenizer |
| [x-transformers](https://github.com/lucidrains/x-transformers) | Phil Wang (lucidrains) | MIT | The rotary embedding of Voice Changer's flow model |
| [NVIDIA NeMo Speech](https://github.com/NVIDIA-NeMo/Speech) | NVIDIA | Apache-2.0 | The Nemotron-3 Diarization runtime (model C) and its log-Mel front end |
| [Transformers](https://github.com/huggingface/transformers) | Hugging Face | Apache-2.0 | The Nemotron-3 diarization model and feature extractor (model C) |

The Nemotron-3 runtime also keeps the notices of earlier code that NeMo itself derives from:
[patter](https://github.com/ryanleary/patter) (Ryan Leary) and [ESPnet](https://github.com/espnet/espnet) (Johns Hopkins
University).

## Inspiration {#inspiration}

These projects inspired NexusTools features by their ideas, look or behavior. They are listed here as an inspiration, not as
adapted code.

- **[ComfyUI-Pixaroma](https://github.com/pixaroma/ComfyUI-Pixaroma)** (pixaroma): the Pause / Pass, Regenerate and Continue
  controls (the same way of working, with a different mechanism inside), the Save Video filename editor, and Load Video, whose
  controls, defaults and frame rules follow Pixaroma's Load Video.
- **[ComfyUI-VideoHelperSuite](https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite)** (Kosinkadink): Save Video shows its
  `fps` value as VideoHelperSuite's frame rate does, with only the decimals needed.

Drag & Drop can also create the loaders of ComfyUI-VideoHelperSuite and ComfyUI-Pixaroma when they are installed: this is
compatibility with those packs, not code taken from them.

## Software NexusTools runs on {#dependencies}

- **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)** (Comfy Org), the application NexusTools extends.
- **[PyTorch](https://github.com/pytorch/pytorch)**, **[torchaudio](https://github.com/pytorch/audio)**,
  **[NumPy](https://github.com/numpy/numpy)** and **[PyAV](https://github.com/PyAV-Org/PyAV)**, which come with ComfyUI.
- **[sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)** (k2-fsa, Apache-2.0), listed in NexusTools' `requirements.txt`, for
  models B and D.
- **[librosa](https://github.com/librosa/librosa)** and **[rotary-embedding-torch](https://github.com/lucidrains/rotary-embedding-torch)**,
  listed in `requirements.txt`, for Load Separation Model.
- **[ONNX Runtime](https://github.com/microsoft/onnxruntime)** (Microsoft, MIT), which you install yourself, for models A and D and
  for the Voice Changer.

## Models {#models}

NexusTools contains no model weights. The models it can use are the work of their authors: NVIDIA (SortFormer v2.1 and
Nemotron-3 Diarization), [pyannote](https://github.com/pyannote/pyannote-audio) (segmentation 3.0, converted to ONNX by the
sherpa-onnx project), [3D-Speaker](https://github.com/modelscope/3D-Speaker) of ModelScope (ERes2Net Base), the Mel-Band
RoFormer authors and [FunAudioLLM](https://github.com/FunAudioLLM/CosyVoice) (Fun-CosyVoice3-0.5B-2512, used by the Voice Changer). Their sources and licences are on each model page and in
[Model Downloads & Installation](#doc/models/downloads).

See also: [NexusTools overview](#doc/guides/overview), [Third-Party Notices](#doc/guides/third_party_notices).
