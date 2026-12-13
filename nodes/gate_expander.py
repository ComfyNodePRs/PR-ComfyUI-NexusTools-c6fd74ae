"""Gate / Expander: a downward expander, linked (one gain for every channel), that becomes a gate at high Ratio and Range. The offline twin
of web/nexustools_gate_expander_processor.js (the live AudioWorklet): same equations, same arithmetic order;
the dev test suite's support/standard_fx_cases.json holds what both must give.

Per sample: level = 20 log10(max(peak, 1e-6)) dBFS, peak = the largest |sample| of the channels. Target gain (dB, <= 0): below the
Threshold T the output level falls Ratio R times faster than the input -- out = T + (level - T) R, a reduction of (level - T)(R - 1) --,
never more than Range; at or above T, 0. Smoothed in dB, one pole per sample (a = exp(-1 / (ms/1000 * rate))): towards less reduction
(opening) with Attack, and the Hold restarts; towards more (closing) only once Hold has run out, then with Release. Gain = 10 ** (g / 20).
No lookahead: zero latency. Ratio 1 or Range 0 is the very same AUDIO.
"""

import math

import numpy as np
import torch

from .de_plosive import round_half_up

RANGES = {"threshold_db": (-80.0, 0.0), "ratio": (1.0, 20.0), "range_db": (0.0, 80.0), "attack_ms": (0.1, 100.0), "hold_ms": (0.0, 500.0),
          "release_ms": (10.0, 2000.0)}
FLOOR = 1e-6  # -120 dBFS: the level of silence
CHUNK = 1 << 16  # samples per pass: memory stays flat whatever the length


def coefficient(ms: float, rate: int) -> float:
    return math.exp(-1 / (ms / 1000 * rate))


def process_gate_expander(audio: dict, params: dict) -> dict:
    """The Gate / Expander on every item of the AUDIO batch (each from a fresh state: open, its Hold running). Same length, rate, channels
    and dtype."""
    if params["ratio"] == 1 or params["range_db"] == 0:
        return audio
    w = audio["waveform"]
    rate = audio["sample_rate"]
    att, rel = coefficient(params["attack_ms"], rate), coefficient(params["release_ms"], rate)
    hold_n = round_half_up(params["hold_ms"] / 1000 * rate)
    out = torch.empty_like(w)
    for b in range(w.shape[0]):
        g, hold = 0.0, hold_n
        for s0 in range(0, w.shape[-1], CHUNK):
            x = w[b, :, s0:s0 + CHUNK].to("cpu", torch.float64).numpy()
            level = 20 * np.log10(np.maximum(np.abs(x).max(axis=0), FLOOR))
            target = np.maximum(np.minimum(level - params["threshold_db"], 0.0) * (params["ratio"] - 1), -params["range_db"])
            smoothed = []
            for t in target.tolist():
                if t >= g:
                    if t > g:
                        g = t + (g - t) * att
                    hold = hold_n
                elif hold > 0:
                    hold -= 1
                else:
                    g = t + (g - t) * rel
                smoothed.append(g)
            out[b, :, s0:s0 + CHUNK] = torch.from_numpy(x * 10 ** (np.array(smoothed) / 20))
    return {"waveform": out, "sample_rate": rate}
