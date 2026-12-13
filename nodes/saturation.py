"""Saturation / Distortion: one smooth tanh waveshaper, then a dry/wet Mix, then an Output gain. The offline twin of
web/nexustools_saturation_processor.js (the live AudioWorklet): same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json
holds what both must give.

    k = 10 ** (Drive / 20) - 1                       (Drive 0 dB: k = 0)
    shaped = x  when k = 0,  else tanh(k x) / tanh(k)  (full scale stays full scale; odd: symmetric)
    y = (x (1 - Mix) + shaped Mix) x 10 ** (Output / 20)

At low level the shaper's gain is k / tanh(k): about +2.3 dB at 6 dB of Drive, close to the Drive itself at 24 dB, where it clearly
distorts. No oversampling: extreme settings alias (creative distortion, not mastering-grade saturation). Never clamped beyond what tanh
does; stateless, zero latency. Drive 0 or Mix 0, with Output 0, is the very same AUDIO.
"""

import math

import numpy as np
import torch

RANGES = {"drive_db": (0.0, 24.0), "mix": (0.0, 1.0), "output_db": (-24.0, 12.0)}
CHUNK = 1 << 18  # samples per pass: memory stays flat whatever the length


def process_saturation(audio: dict, params: dict) -> dict:
    """Saturation on every item and channel of the AUDIO batch. Same length, rate, channels and dtype."""
    drive, mix, output = params["drive_db"], params["mix"], params["output_db"]
    if (drive == 0 or mix == 0) and output == 0:
        return audio
    w = audio["waveform"]
    k = 10 ** (drive / 20) - 1
    tk = math.tanh(k)
    gain = 10 ** (output / 20)
    out = torch.empty_like(w)
    for s0 in range(0, w.shape[-1], CHUNK):
        x = w[..., s0:s0 + CHUNK].to("cpu", torch.float64).numpy()
        shaped = x if k == 0 else np.tanh(k * x) / tk
        out[..., s0:s0 + CHUNK] = torch.from_numpy((x * (1 - mix) + shaped * mix) * gain)
    return {"waveform": out, "sample_rate": audio["sample_rate"]}
