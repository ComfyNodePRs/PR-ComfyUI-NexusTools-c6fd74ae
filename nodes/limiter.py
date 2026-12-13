"""Limiter: a sample-peak lookahead limiter, linked (one gain for every channel). The offline twin of web/nexustools_limiter_processor.js
(the live AudioWorklet): same equations, same arithmetic order; the dev test suite's support/standard_fx_cases.json holds what both must give.

Live, the audio is delayed by LOOKAHEAD_MS (whole samples, half up) while the detector reads the input as it arrives. Per input sample m:
required(m) = c / max(peak(m), c) (c = 10 ** (Ceiling / 20), peak = the largest |sample| of the channels: 1 below the ceiling);
target(m) = the smallest required over the lookahead -- m - L .. m --, so the gain is already down when a peak leaves the delay; the gain
falls to the target at once and comes back up towards it with Release (one pole, a = exp(-1 / (ms/1000 * rate))). Output(m) = input(m - L)
x gain(m): no output sample above the ceiling, no clamp. Sample peaks only: not a true-peak (inter-sample) limiter, no oversampling.
Here the delay is compensated (same length, same timing; the detector hears silence after the end).
"""

import math

import numpy as np
import torch
from scipy.ndimage import minimum_filter1d

from .de_plosive import round_half_up

RANGES = {"ceiling_db": (-12.0, 0.0), "release_ms": (10.0, 1000.0)}
LOOKAHEAD_MS = 5.0
CHUNK = 1 << 16  # samples per pass: memory stays flat whatever the length


def lookahead_samples(rate: int) -> int:
    return round_half_up(rate * LOOKAHEAD_MS / 1000)


def process_limiter(audio: dict, params: dict) -> dict:
    """The Limiter on every item of the AUDIO batch (each from a fresh state), its lookahead compensated. Same length, rate, channels and
    dtype."""
    w = audio["waveform"]
    rate = audio["sample_rate"]
    n = w.shape[-1]
    la = lookahead_samples(rate)
    c = 10 ** (params["ceiling_db"] / 20)
    rel = math.exp(-1 / (params["release_ms"] / 1000 * rate))
    out = torch.empty_like(w)
    for b in range(w.shape[0]):
        g = 1.0
        carry = np.ones(la)  # the required gains of the last `la` input samples (before the start: silence)
        for s0 in range(0, n + la, CHUNK):  # input positions; the output of position m is the input sample m - la
            s1 = min(s0 + CHUNK, n + la)
            x = np.zeros((w.shape[1], s1 - s0))
            if s0 < n:
                x[:, :min(s1, n) - s0] = w[b, :, s0:min(s1, n)].to("cpu", torch.float64).numpy()
            arr = np.concatenate([carry, c / np.maximum(np.abs(x).max(axis=0), c)])
            target = minimum_filter1d(arr, la + 1)[(la + 1) // 2:(la + 1) // 2 + s1 - s0]  # min of arr[j .. j + la]
            carry = arr[arr.shape[0] - la:]
            gains = []
            for t in target.tolist():
                g = t if t < g else t + (g - t) * rel
                gains.append(g)
            o0, o1 = max(s0 - la, 0), s1 - la
            if o1 > o0:
                out[b, :, o0:o1] = torch.from_numpy(w[b, :, o0:o1].to("cpu", torch.float64).numpy() * np.array(gains[o0 + la - s0:]))
    return {"waveform": out, "sample_rate": rate}
