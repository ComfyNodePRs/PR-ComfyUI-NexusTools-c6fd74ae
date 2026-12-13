# Third-party notices

## Mel-Band RoFormer architecture (`nodes/melband_roformer.py`)

Not imported from, and has no dependency on, the `ComfyUI-MelBandRoFormer` custom node.
This file is an independently vendored adaptation of the underlying, differently-licensed
open-source architecture, adapted from two upstream sources.

### Source 1: lucidrains/BS-RoFormer

- Repository: https://github.com/lucidrains/BS-RoFormer
- License: MIT, Copyright (c) 2023 Phil Wang — full text: [`LICENSES/BS-RoFormer-MIT.txt`](LICENSES/BS-RoFormer-MIT.txt)
- File adapted: `bs_roformer/mel_band_roformer.py`
- Revision: `fe0363758d8241357088ca1262bd83efc12d2bd0` (branch `main`)

### Source 2: ZFTurbo/Music-Source-Separation-Training

- Repository: https://github.com/ZFTurbo/Music-Source-Separation-Training
- License: MIT, Copyright (c) 2024 Roman Solovyev (ZFTurbo) — full text: [`LICENSES/Music-Source-Separation-Training-MIT.txt`](LICENSES/Music-Source-Separation-Training-MIT.txt)
- Files adapted:
  - `models/bs_roformer/mel_band_roformer.py`, revision `e491b540cac3a91ba0d438984adab3cdcaf527e6` (branch `main`)
  - `models/bs_roformer/attend.py`, revision `837f766c0b0583ce09f35c6e6752255374dd4ca9` (branch `main`)

Revisions verified via the GitHub API (`commits?path=<file>&sha=main`) on 2026-09-17.

### Adaptations made

- Removed the `beartype` runtime type-checking decorators (package not installed/required here).
- Removed the optional `hyper_connections`/`PoPE_pytorch` code paths present in the lucidrains
  version (neither package is installed or required; this project's config never sets `use_pope=True`).
- Simplified the attention backend to call `torch.nn.functional.scaled_dot_product_attention`
  directly instead of the deprecated `torch.backends.cuda.sdp_kernel` context manager used by
  the ZFTurbo `attend.py` reference.

These are packaging/compatibility changes only; the model math is unchanged, and the resulting
architecture was verified to strict-load the published `MelBandRoformer_fp16.safetensors`
checkpoint with zero missing and zero unexpected keys.

The separation weights themselves are not included: users download them (see `web/docs/models/`). The original model,
https://huggingface.co/KimberleyJSN/melbandroformer, is released under the MIT License.

## Nemotron-3 Diarization runtime (`nodes/nemotron3.py`)

This one file is licensed under the Apache License, Version 2.0 -- full text: [`LICENSES/Apache-2.0.txt`](LICENSES/Apache-2.0.txt).
It is a modified version of code from the two upstream sources below, and its header carries their notices. The rest of
NexusTools stays under the MIT License (`LICENSE`).

### Source 1: NVIDIA NeMo Speech

- Repository: https://github.com/NVIDIA-NeMo/Speech
- License: Apache-2.0, Copyright (c) NVIDIA CORPORATION & AFFILIATES. All rights reserved.
- Revision: `cf724ac337d1ebc7d0dda1e23fb80916f52927a5`
- Files adapted:
  - `nemo/collections/asr/parts/preprocessing/features.py` (Copyright (c) 2020 NVIDIA) -- the log-Mel front end
  - `nemo/collections/asr/parts/submodules/multi_head_attention.py` (Copyright (c) 2020 NVIDIA) -- the attention
  - `nemo/collections/asr/modules/sortformer_modules.py` (Copyright (c) 2025 NVIDIA) -- the speaker head and the speaker
    cache compression
- Notices of earlier code, kept as those files carry them:
  - `features.py`: Copyright (c) 2018 Ryan Leary, MIT License, code artifacts adapted from https://github.com/ryanleary/patter
    (the full MIT notice is reproduced in the header of `nodes/nemotron3.py`).
  - `multi_head_attention.py`: Copyright 2017 Johns Hopkins University (Shinji Watanabe), Apache-2.0, part of the code
    adopted from https://github.com/espnet/espnet.

### Source 2: Hugging Face Transformers

- Repository: https://github.com/huggingface/transformers
- License: Apache-2.0, Copyright 2026 The HuggingFace Inc. team. All rights reserved.
- Files adapted:
  - `src/transformers/models/nemotron3_diarization/modeling_nemotron3_diarization.py` -- the Nemotron-3 diarization model
    (introduced in `8f080cb5aa480f794283c6e8618f917cc9a6506d`, audited at `c8b81b63232be35ab1774dd3cabbf499d8b9808f`)
  - `src/transformers/models/nemotron_asr_streaming/feature_extraction_nemotron_asr_streaming.py` -- the feature extractor
    that model uses, revision `2df80c4f5863192f1d4cc698bd4f1e1d254e14ba`

Revisions, files and copyright lines verified against the repositories at those commits on 2026-10-14. Neither project
has a `NOTICE` file at those revisions.

### Adaptations made

- Rewritten as one inference-only module fixed to the Nemotron-3-Diarization checkpoint: the hyper-parameters are constants,
  with no configuration objects and no training code.
- The model reads its weights from ordinary torch modules, so ComfyUI's model management can load and offload it.
- The input is an already decoded waveform tensor instead of a file.
- No NeMo, Transformers, Lightning or lhotse import.

## Diarization models and runtimes (not redistributed)

NexusTools contains **no** diarization model weights and no copy of any runtime: nothing is bundled,
downloaded or installed for you. Users obtain the files themselves (see `web/docs/models/`). For
reference, as verified from the sources named there:

- **SortFormer v2.1** — NVIDIA `diar_streaming_sortformer_4spk-v2.1`, released under the NVIDIA Open
  Model License (https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/).
- **Sherpa pyannote segmentation 3.0** — the pyannote `segmentation-3.0` weights converted to ONNX by the
  sherpa-onnx project; the archive's own `LICENSE` is MIT, Copyright (c) 2022 CNRS.
- **Nemotron-3 Diarization** — NVIDIA `Nemotron-3-Diarization`, released under the OpenMDW 1.1 licence named on its
  model card (https://huggingface.co/nvidia/Nemotron-3-Diarization).
- **ERes2Net Base speaker embedding** — from the 3D-Speaker project (https://github.com/modelscope/3D-Speaker,
  Apache-2.0 for the code; check that project's terms for the weights).
- **sherpa-onnx** (Python package, imported lazily) — Apache-2.0 (https://github.com/k2-fsa/sherpa-onnx).
- **onnxruntime** (Python package, imported lazily) — MIT.

## CosyVoice3 voice conversion (`nodes/cosyvoice3_vc/upstream/`)

The files in `nodes/cosyvoice3_vc/upstream/` are copies of upstream code used by Voice Changer - NexusTools; each keeps its upstream
license and copyright header, plus a first line naming its source file, revision and modifications. Modifications are packaging only
(relative imports, unused classes and demo blocks removed, `omegaconf` replaced by `types.SimpleNamespace`, one seed call narrowed to the CPU generator with the same draws); the conversion was verified to give the same
output, bit for bit, as the upstream code on the same weights. The rest of `nodes/cosyvoice3_vc/` is NexusTools code (MIT License).

- **CosyVoice** -- https://github.com/FunAudioLLM/CosyVoice, revision `55e3e370a0ac30c3c4ca461aec4e9583f5bd4713`.
  License: Apache-2.0, Copyright (c) 2024 Alibaba Inc -- full text: [`LICENSES/Apache-2.0.txt`](LICENSES/Apache-2.0.txt).
  Files: `cosyvoice/flow/flow.py`, `flow_matching.py`, `DiT/dit.py`, `DiT/modules.py`, `cosyvoice/hifigan/generator.py`,
  `f0_predictor.py`, `cosyvoice/transformer/convolution.py`, `activation.py`, `upsample_encoder.py` (PreLookaheadLayer only),
  `cosyvoice/utils/mask.py`, `common.py`.
- **Matcha-TTS** -- https://github.com/shivammehta25/Matcha-TTS, revision `dd9105b34bf2be2230f4aa1e4769fb586a3c824e`.
  License: MIT, Copyright (c) 2023 Shivam Mehta -- full text: [`LICENSES/Matcha-TTS-MIT.txt`](LICENSES/Matcha-TTS-MIT.txt).
  Files: `matcha/models/components/flow_matching.py` (BASECFM only), `matcha/utils/audio.py`.
- **openai-whisper** -- https://github.com/openai/whisper, PyPI release `20231117`.
  License: MIT, Copyright (c) 2022 OpenAI -- full text: [`LICENSES/openai-whisper-MIT.txt`](LICENSES/openai-whisper-MIT.txt).
  Files: `whisper/audio.py` (log-Mel spectrogram), `whisper/assets/mel_filters.npz`.
- **x-transformers** -- https://github.com/lucidrains/x-transformers, PyPI release `2.11.24`.
  License: MIT, Copyright (c) 2020 Phil Wang -- full text: [`LICENSES/x-transformers-MIT.txt`](LICENSES/x-transformers-MIT.txt).
  File: `x_transformers/x_transformers.py` (rotary embedding only).

The model weights are not included and never downloaded: users obtain Fun-CosyVoice3-0.5B-2512
(https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512) themselves and should check its model card for its terms.
**onnxruntime** (Python package, imported lazily) -- MIT.

## NexusTools Help window (`web/nexustools_help*.js`)

Portions of the NexusTools Help user interface -- the floating window, its drag / resize handling, layout and styles, the Home screen,
the search and the page actions -- are adapted from ComfyUI-Pixaroma's Help browser.
No Pixaroma logo, icon, image or documentation content is included.

- Repository: https://github.com/pixaroma/ComfyUI-Pixaroma
- License: MIT, Copyright (c) 2026 pixaroma — full text: [`LICENSES/ComfyUI-Pixaroma-MIT.txt`](LICENSES/ComfyUI-Pixaroma-MIT.txt)
- Revision: version 1.4.157, commit `a63a793842dfd59013d0df0e749ffd4441678307`
- Files adapted (Pixaroma paths under `js/`):
  - `web/nexustools_help_window.js` — `help_browser/window.mjs`, `help_browser/css.mjs`, `shared/floating_window.mjs`
  - `web/nexustools_help.js` — `help_browser/index.js` (the page actions, the results line, the version copy),
    `help_browser/actions.mjs` (the clipboard copy)
  - `web/nexustools_help_home.js` — `help_browser/index.js` (`renderHome`, `makeDraggable`), `help_browser/content.mjs` (`buildCard`),
    `help_browser/actions.mjs` (the toast, the node creation)
  - `web/nexustools_help_search.js` — `help_browser/search.mjs`
