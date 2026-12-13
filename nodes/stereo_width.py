"""Stereo Width: mid/side width of a stereo pair. The offline twin of web/nexustools_stereo_width_processor.js (the live AudioWorklet): same
equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json holds what both must give.

    M = (L + R) / 2,  S = (L - R) / 2 x width,  L' = M + S,  R' = M - S        (width: 0 mono, 1 unchanged, 2 the side doubled)

Mono is unchanged; with more than two channels only the first two (a stereo pair) are processed, the others pass unchanged (NexusTools has
no surround layout). Never normalized or clamped: widening can raise peaks above 0 dBFS. Stateless, zero latency.
"""

import torch

RANGES = {"width": (0.0, 2.0)}
CHUNK = 1 << 18  # samples per pass: memory stays flat whatever the length


def process_stereo_width(audio: dict, params: dict) -> dict:
    """Stereo Width on every item of the AUDIO batch. Width 1 (100 %) or a mono AUDIO is the very same AUDIO. Same length, rate, channels
    and dtype."""
    w = audio["waveform"]
    width = params["width"]
    if width == 1 or w.shape[1] < 2:
        return audio
    out = w.clone()
    for s0 in range(0, w.shape[-1], CHUNK):
        x = w[:, :2, s0:s0 + CHUNK].to("cpu", torch.float64).numpy()
        m = (x[:, 0] + x[:, 1]) * 0.5
        s = (x[:, 0] - x[:, 1]) * 0.5 * width
        out[:, 0, s0:s0 + CHUNK] = torch.from_numpy(m + s)
        out[:, 1, s0:s0 + CHUNK] = torch.from_numpy(m - s)
    return {"waveform": out, "sample_rate": audio["sample_rate"]}
